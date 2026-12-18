// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthBars from '@/features/month/MonthBars'
import { axeViolations } from '@/lib/axe'

afterEach(cleanup)

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }
const BUCKET_IDS: Bucket[] = ['essentials', 'pleasure', 'savings']

let nextId = 1
function tx(euros: number, categoryId: string, kind: Transaction['kind'] = 'expense'): Transaction {
  return { id: nextId++, date: '2026-11-10', amountCents: Math.round(euros * 100), kind, categoryId }
}

/** Mese con entrate (Stipendio), spese Necessità (Casa) e Desideri (Ristoranti), in euro. */
function month(income: number, essentials: number, pleasure: number): Transaction[] {
  return [
    ...(income ? [tx(income, 'salary', 'income')] : []),
    ...(essentials ? [tx(essentials, 'housing')] : []),
    ...(pleasure ? [tx(pleasure, 'restaurants')] : []),
  ]
}

function setup(txs: Transaction[], pct = PCT) {
  const onAddIncome = vi.fn()
  render(
    <IconProvider>
      <main>
        <MonthBars txs={txs} pct={pct} onAddIncome={onAddIncome} />
      </main>
    </IconProvider>,
  )
  return { onAddIncome }
}

const NBSP = '\u00A0'
const eur = (s: string) => `${s}${NBSP}€`

function row(bucket: Bucket) {
  return document.querySelector<HTMLElement>(`[data-bucket="${bucket}"]`)!
}

/** Testo visibile della riga, senza la frase per lo screen reader. */
function visible(bucket: Bucket) {
  return row(bucket).querySelector<HTMLElement>('[data-visible]')!.textContent
}

/** Frase letta dallo screen reader per la riga. */
function spoken(bucket: Bucket) {
  return row(bucket).querySelector<HTMLElement>('.sr-only')!.textContent
}

function bar(bucket: Bucket) {
  return row(bucket).querySelector<HTMLElement>('[data-bar]')
}

function box(bucket: Bucket) {
  return row(bucket).querySelector<HTMLElement>('[data-box]')!
}

function incomeRow() {
  return document.querySelector<HTMLElement>('[data-income]')!
}

const hasWarning = (el: Element) => el.querySelector('svg') !== null

describe('MonthBars', () => {
  it('mockup 1: entrate, testi di stato e "speso / obiettivo" senza percentuali', () => {
    setup(month(1000, 100, 100))
    expect(incomeRow().textContent).toBe(`Entrate${eur('1.000,00')}`)
    expect(visible('essentials')).toBe(`NecessitàRestano ${eur('400,00')}${eur('100,00')} / ${eur('500,00')}`)
    expect(visible('pleasure')).toBe(`DesideriRestano ${eur('200,00')}${eur('100,00')} / ${eur('300,00')}`)
    expect(visible('savings')).toBe(`Risparmio+${eur('600,00')} sull'obiettivo${eur('800,00')} / ${eur('200,00')}`)
    for (const b of BUCKET_IDS) expect(visible(b)).not.toContain('%')
  })

  it('mockup 2: Necessità sforata, Desideri limitati alle entrate rimaste, Risparmio sotto', () => {
    setup(month(1000, 900, 0))
    expect(visible('essentials')).toBe(`NecessitàSforato di ${eur('400,00')}${eur('900,00')} / ${eur('500,00')}`)
    expect(visible('pleasure')).toBe(`DesideriRestano ${eur('100,00')}${eur('0,00')} / ${eur('300,00')}`)
    expect(visible('savings')).toBe(`RisparmioMancano ${eur('100,00')}${eur('100,00')} / ${eur('200,00')}`)
  })

  it('mockup 4: nessuna spesa', () => {
    setup(month(1000, 0, 0))
    expect(visible('savings')).toBe(`Risparmio+${eur('800,00')} sull'obiettivo${eur('1.000,00')} / ${eur('200,00')}`)
  })

  it('Risparmio uguale all\'obiettivo: obiettivo raggiunto, senza avviso', () => {
    setup(month(1000, 500, 300))
    expect(visible('savings')).toBe(`RisparmioObiettivo raggiunto${eur('200,00')} / ${eur('200,00')}`)
    expect(hasWarning(row('savings'))).toBe(false)
  })

  it('mockup 5: avviso delle Entrate oltre mille con il separatore', () => {
    setup(month(1000, 1200, 1200))
    expect(incomeRow().textContent).toBe(`Entrate${eur('1.000,00')}Hai speso ${eur('1.400,00')} più delle entrate`)
    expect(hasWarning(incomeRow())).toBe(true)
  })

  it('mockup 6: Risparmio negativo con il segno meno tipografico', () => {
    setup(month(1000, 800, 800))
    expect(incomeRow().textContent).toContain(`Hai speso ${eur('600,00')} più delle entrate`)
    expect(visible('savings')).toBe(`RisparmioMancano ${eur('800,00')}−${eur('600,00')} / ${eur('200,00')}`)
  })

  it('spese entro le entrate: nessun avviso sotto le Entrate', () => {
    setup(month(1000, 500, 500))
    expect(incomeRow().textContent).toBe(`Entrate${eur('1.000,00')}`)
    expect(hasWarning(incomeRow())).toBe(false)
  })

  it('larghezze di barra e riquadro sulla scala delle entrate', () => {
    setup(month(1000, 100, 100))
    expect(bar('essentials')!.style.width).toBe('10%')
    expect(box('essentials').style.width).toBe('50%')
    expect(box('pleasure').style.width).toBe('30%')
    expect(bar('savings')!.style.width).toBe('80%')
    expect(box('savings').style.width).toBe('20%')
  })

  it('stati negativi: righe rosse sulle barre sforate e sul Risparmio positivo sotto l\'obiettivo', () => {
    setup(month(1000, 800, 50))
    expect(bar('essentials')!.dataset.negative).toBe('true')
    expect(bar('essentials')!.style.backgroundImage).toContain('repeating-linear-gradient')
    expect(bar('pleasure')!.dataset.negative).toBe('false')
    expect(bar('pleasure')!.style.backgroundImage).toBe('')
    expect(bar('savings')!.dataset.negative).toBe('true')
    expect(box('savings').dataset.negative).toBe('false')
  })

  it('stati normali: riempimento marrone, riquadri con il bordo dei componenti', () => {
    setup(month(1000, 100, 100))
    for (const b of BUCKET_IDS) {
      expect(bar(b)!.className).toContain('bg-bar-fill')
      expect(bar(b)!.dataset.negative).toBe('false')
      expect(box(b).className).toContain('border-bar-box')
    }
  })

  it('Risparmio negativo: nessuna barra e riquadro con il bordo rosso', () => {
    setup(month(1000, 800, 800))
    expect(bar('savings')).toBeNull()
    expect(box('savings').dataset.negative).toBe('true')
    expect(box('savings').className).toContain('border-bar-negative')
  })

  it('sfumatura solo per le barre oltre le entrate', () => {
    setup(month(1000, 1200, 1000))
    expect(bar('essentials')!.style.width).toBe('100%')
    expect(bar('essentials')!.dataset.fade).toBe('true')
    expect(bar('pleasure')!.style.width).toBe('100%')
    expect(bar('pleasure')!.dataset.fade).toBe('false')
  })

  it('icona di avviso solo negli stati negativi', () => {
    setup(month(1000, 900, 0))
    expect(hasWarning(row('essentials'))).toBe(true)
    expect(hasWarning(row('pleasure'))).toBe(false)
    expect(hasWarning(row('savings'))).toBe(true)
  })

  it('una frase per riga allo screen reader, parte visibile nascosta', () => {
    setup(month(1000, 900, 0))
    expect(spoken('essentials')).toBe(`Necessità, ${eur('900,00')} su ${eur('500,00')}, sforato di ${eur('400,00')}`)
    expect(spoken('pleasure')).toBe(`Desideri, ${eur('0,00')} su ${eur('300,00')}, restano ${eur('100,00')}`)
    expect(spoken('savings')).toBe(`Risparmio, ${eur('100,00')} su ${eur('200,00')}, mancano ${eur('100,00')}`)
    for (const b of BUCKET_IDS) expect(row(b).querySelector('[data-visible]')!.getAttribute('aria-hidden')).toBe('true')
  })

  it('frase del Risparmio sopra l\'obiettivo e raggiunto', () => {
    setup(month(1000, 100, 100))
    expect(spoken('savings')).toBe(`Risparmio, ${eur('800,00')} su ${eur('200,00')}, +${eur('600,00')} sull'obiettivo`)
    cleanup()
    setup(month(1000, 500, 300))
    expect(spoken('savings')).toBe(`Risparmio, ${eur('200,00')} su ${eur('200,00')}, obiettivo raggiunto`)
  })

  it('righe e barre non sono controlli e non ricevono il focus', () => {
    setup(month(1000, 900, 0))
    expect(document.querySelectorAll('[data-bucket] button, [data-bucket] [tabindex], [data-bucket] [role="button"]')).toHaveLength(0)
  })

  it('transizione della larghezza tolta con la riduzione delle animazioni', () => {
    setup(month(1000, 100, 100))
    expect(bar('essentials')!.className).toContain('motion-reduce:transition-none')
    expect(box('essentials').className).toContain('motion-reduce:transition-none')
  })

  describe('mese senza entrate', () => {
    it('importi spesi, Risparmio non calcolabile, niente barre né riquadri', () => {
      setup(month(0, 100, 0))
      expect(incomeRow().textContent).toBe(`Entrate${eur('0,00')}Nessuna entrata: obiettivi non calcolabili`)
      expect(visible('essentials')).toBe(`Necessità${eur('100,00')}`)
      expect(visible('pleasure')).toBe(`Desideri${eur('0,00')}`)
      expect(visible('savings')).toBe('RisparmioNon calcolabile')
      expect(document.querySelectorAll('[data-bar], [data-box]')).toHaveLength(0)
    })

    it('frasi per lo screen reader', () => {
      setup(month(0, 100, 0))
      expect(spoken('essentials')).toBe(`Necessità, ${eur('100,00')}`)
      expect(spoken('savings')).toBe('Risparmio, non calcolabile')
    })

    it('"Aggiungi entrata" chiama onAddIncome', async () => {
      const { onAddIncome } = setup(month(0, 100, 0))
      await userEvent.click(screen.getByRole('button', { name: 'Aggiungi entrata' }))
      expect(onAddIncome).toHaveBeenCalledOnce()
    })
  })

  it('nessuna violazione axe, con sforamento, Risparmio negativo e senza entrate', async () => {
    setup(month(1000, 800, 800))
    expect(await axeViolations()).toEqual([])
    cleanup()
    setup(month(0, 100, 0))
    expect(await axeViolations()).toEqual([])
  })
})
