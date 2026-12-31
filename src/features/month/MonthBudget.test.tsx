// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import type { Bucket, SpendingBucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthBudget from '@/features/month/MonthBudget'
import { axeViolations } from '@/lib/axe'

afterEach(cleanup)

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }
const SPENDING: SpendingBucket[] = ['essentials', 'pleasure']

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

function setup(txs: Transaction[], { pct = PCT, closed = false } = {}) {
  const onAddIncome = vi.fn()
  render(
    <IconProvider>
      <main>
        <MonthBudget txs={txs} pct={pct} closed={closed} onAddIncome={onAddIncome} />
      </main>
    </IconProvider>,
  )
  return { onAddIncome }
}

const NBSP = '\u00A0'
const eur = (s: string) => `${s}${NBSP}€`

function row(bucket: SpendingBucket) {
  return document.querySelector<HTMLElement>(`[data-bucket="${bucket}"]`)!
}

/** Testo visibile della riga, senza la frase per lo screen reader. */
function visible(bucket: SpendingBucket) {
  return row(bucket).querySelector<HTMLElement>('[data-visible]')!.textContent
}

/** Frase letta dallo screen reader per la riga. */
function spoken(bucket: SpendingBucket) {
  return row(bucket).querySelector<HTMLElement>('.sr-only')!.textContent
}

const part = (bucket: SpendingBucket, name: string) => row(bucket).querySelector<HTMLElement>(`[data-${name}]`)
const amount = (bucket: SpendingBucket) => part(bucket, 'amount')!
const savings = () => document.querySelector<HTMLElement>('[data-savings]')!
const incomeRow = () => document.querySelector<HTMLElement>('[data-income]')!
const hasWarning = (el: Element) => el.querySelector('svg') !== null

describe('MonthBudget', () => {
  describe('testi dei casi', () => {
    it('entro il budget, mese aperto: resto, "da spendere" e "Spesi X su Y"', () => {
      setup(month(1850, 808.7, 353.89))
      expect(incomeRow().textContent).toBe(`Entrate${eur('1.850,00')}`)
      expect(visible('essentials')).toBe(`Necessità${eur('116,30')}da spendereSpesi ${eur('808,70')} su ${eur('925,00')}`)
      expect(visible('pleasure')).toBe(`Desideri${eur('201,11')}da spendereSpesi ${eur('353,89')} su ${eur('555,00')}`)
      for (const b of SPENDING) expect(visible(b)).not.toContain('%')
    })

    it('entro il budget, mese chiuso: "non spesi"', () => {
      setup(month(1850, 765, 0), { closed: true })
      expect(visible('essentials')).toBe(`Necessità${eur('160,00')}non spesiSpesi ${eur('765,00')} su ${eur('925,00')}`)
    })

    it('oltre il budget: eccesso in rosso, "oltre il budget"', () => {
      setup(month(1850, 0, 778))
      expect(visible('pleasure')).toBe(`Desideri${eur('223,00')}oltre il budgetSpesi ${eur('778,00')} su ${eur('555,00')}`)
      expect(amount('pleasure').className).toContain('text-error')
      expect(amount('essentials').className).not.toContain('text-error')
    })

    it('oltre il budget anche a mese chiuso: "oltre il budget"', () => {
      setup(month(1850, 0, 778), { closed: true })
      expect(visible('pleasure')).toContain('oltre il budget')
    })

    it('budget allo 0% con spese: speso in rosso, nota al posto di "Spesi X su Y", senza barra', () => {
      setup(month(1000, 300, 40), { pct: { essentials: 70, pleasure: 0, savings: 30 } })
      expect(visible('pleasure')).toBe(`Desideri${eur('40,00')}oltre il budgetBudget allo 0%: ogni spesa lo supera.`)
      expect(amount('pleasure').className).toContain('text-error')
      expect(part('pleasure', 'track')).toBeNull()
    })

    it('budget allo 0% senza spese: "spesi", non rosso, senza icona', () => {
      setup(month(1000, 300, 0), { pct: { essentials: 70, pleasure: 0, savings: 30 } })
      expect(visible('pleasure')).toBe(`Desideri${eur('0,00')}spesiBudget allo 0%: ogni spesa lo supera.`)
      expect(amount('pleasure').className).not.toContain('text-error')
      expect(hasWarning(row('pleasure'))).toBe(false)
    })

    it('budget finito: "0,00 €" e "da spendere", senza rosso né icona', () => {
      setup(month(1850, 0, 555))
      expect(visible('pleasure')).toBe(`Desideri${eur('0,00')}da spendereSpesi ${eur('555,00')} su ${eur('555,00')}`)
      expect(amount('pleasure').className).not.toContain('text-error')
      expect(hasWarning(row('pleasure'))).toBe(false)
    })
  })

  describe('note delle entrate', () => {
    it('entrate che non coprono il budget', () => {
      setup(month(1850, 1500, 100))
      expect(visible('pleasure')).toBe(
        `Desideri${eur('250,00')}da spendereSpesi ${eur('100,00')} su ${eur('555,00')}` +
          `Hai ancora ${eur('455,00')} di budget, ma solo ${eur('250,00')} di entrate. Se li spendi, non risparmi nulla.`,
      )
    })

    it('entrate finite', () => {
      setup(month(1000, 900, 100))
      expect(part('pleasure', 'note')!.textContent).toBe(`Hai ancora ${eur('200,00')} di budget, ma le entrate sono finite.`)
    })

    it('nessuna nota quando il resto è il budget', () => {
      setup(month(1850, 808.7, 353.89))
      for (const b of SPENDING) expect(part(b, 'note')).toBeNull()
    })
  })

  it('icona di avviso solo oltre il budget', () => {
    setup(month(1850, 1300, 100))
    expect(hasWarning(row('essentials'))).toBe(true)
    expect(hasWarning(row('pleasure'))).toBe(false)
  })

  describe('barra', () => {
    it('entro il budget: piena fino allo speso, tacca al budget, niente righe', () => {
      setup(month(1000, 400, 100))
      expect(part('essentials', 'solid')!.style.width).toBe('40%')
      expect(part('essentials', 'tick')!.style.left).toBe('50%')
      expect(part('essentials', 'striped')).toBeNull()
      expect(part('pleasure', 'tick')!.style.left).toBe('30%')
    })

    it('oltre il budget: piena fino alla tacca, righe rosse dalla tacca allo speso', () => {
      setup(month(1000, 700, 0))
      expect(part('essentials', 'solid')!.style.width).toBe('50%')
      const striped = part('essentials', 'striped')!
      expect(striped.style.left).toBe('50%')
      expect(striped.style.width).toBe('20%')
      expect(striped.style.backgroundImage).toContain('repeating-linear-gradient')
    })

    it('oltre le entrate: la barra si ferma al 100%', () => {
      setup(month(1000, 1500, 0))
      expect(part('essentials', 'solid')!.style.width).toBe('50%')
      expect(part('essentials', 'striped')!.style.width).toBe('50%')
    })

    it('stessa scala: stessa spesa, stessa lunghezza', () => {
      setup(month(1000, 200, 200))
      expect(part('essentials', 'solid')!.style.width).toBe(part('pleasure', 'solid')!.style.width)
    })

    it('colori: marrone scuro per Necessità, chiaro per Desideri', () => {
      setup(month(1000, 100, 100))
      expect(part('essentials', 'solid')!.className).toContain('bg-primary')
      expect(part('pleasure', 'solid')!.className).toContain('bg-chart-soft')
    })

    it('transizione della larghezza tolta con la riduzione delle animazioni', () => {
      setup(month(1000, 700, 100))
      for (const name of ['solid', 'striped', 'tick']) {
        expect(part('essentials', name)!.className).toContain('motion-reduce:transition-none')
      }
    })
  })

  describe('riquadro del Risparmio', () => {
    it('sopra l\'obiettivo', () => {
      setup(month(1850, 808.7, 353.89))
      expect(savings().textContent).toBe(`Risparmio${eur('687,41')}+${eur('317,41')} sull'obiettivo`)
      expect(hasWarning(savings())).toBe(false)
    })

    it('obiettivo raggiunto, senza icona', () => {
      setup(month(1000, 500, 300))
      expect(savings().textContent).toBe(`Risparmio${eur('200,00')}Obiettivo raggiunto`)
      expect(hasWarning(savings())).toBe(false)
    })

    it('sotto l\'obiettivo: icona e "Mancano Z"', () => {
      setup(month(1000, 900, 0))
      expect(savings().textContent).toBe(`Risparmio${eur('100,00')}Mancano ${eur('100,00')}`)
      expect(hasWarning(savings())).toBe(true)
    })

    it('negativo, con il segno meno tipografico, e avviso sotto le Entrate', () => {
      setup(month(1000, 800, 800))
      expect(savings().textContent).toBe(`Risparmio−${eur('600,00')}Mancano ${eur('800,00')}`)
      expect(incomeRow().textContent).toBe(`Entrate${eur('1.000,00')}Hai speso ${eur('600,00')} più delle entrate`)
    })

    it('spese entro le entrate: nessun avviso sotto le Entrate', () => {
      setup(month(1000, 500, 500))
      expect(incomeRow().textContent).toBe(`Entrate${eur('1.000,00')}`)
    })

    it('testo normale, non nascosto alle tecnologie assistive', () => {
      setup(month(1000, 100, 100))
      expect(savings().closest('[aria-hidden]')).toBeNull()
      expect(savings().querySelector('[aria-hidden="true"]:not(svg)')).toBeNull()
    })
  })

  describe('mese senza entrate', () => {
    it('speso con "spesi", senza barra; riquadro del Risparmio con testo e pulsante', () => {
      setup(month(0, 584.3, 17))
      expect(incomeRow().textContent).toBe(`Entrate${eur('0,00')}`)
      expect(visible('essentials')).toBe(`Necessità${eur('584,30')}spesi`)
      expect(visible('pleasure')).toBe(`Desideri${eur('17,00')}spesi`)
      expect(document.querySelectorAll('[data-track]')).toHaveLength(0)
      expect(savings().textContent).toBe("RisparmioAggiungi entrataAggiungi un'entrata per calcolare budget e risparmio")
    })

    it('frasi per lo screen reader', () => {
      setup(month(0, 584.3, 0))
      expect(spoken('essentials')).toBe(`Necessità, ${eur('584,30')} spesi`)
      expect(spoken('pleasure')).toBe(`Desideri, ${eur('0,00')} spesi`)
    })

    it('"Aggiungi entrata" sta nel riquadro e chiama onAddIncome', async () => {
      const { onAddIncome } = setup(month(0, 100, 0))
      const button = screen.getByRole('button', { name: 'Aggiungi entrata' })
      expect(savings().contains(button)).toBe(true)
      await userEvent.click(button)
      expect(onAddIncome).toHaveBeenCalledOnce()
    })
  })

  describe('screen reader', () => {
    it('una frase per bucket, parte visibile nascosta', () => {
      setup(month(1850, 808.7, 778))
      expect(spoken('essentials')).toBe(`Necessità, ${eur('116,30')} da spendere, spesi ${eur('808,70')} su ${eur('925,00')}`)
      expect(spoken('pleasure')).toBe(`Desideri, ${eur('223,00')} oltre il budget, spesi ${eur('778,00')} su ${eur('555,00')}`)
      for (const b of SPENDING) expect(row(b).querySelector('[data-visible]')!.getAttribute('aria-hidden')).toBe('true')
    })

    it('mese chiuso, nota e budget allo 0% entrano nella frase', () => {
      setup(month(1850, 765, 0), { closed: true })
      expect(spoken('essentials')).toBe(`Necessità, ${eur('160,00')} non spesi, spesi ${eur('765,00')} su ${eur('925,00')}`)
      cleanup()
      setup(month(1850, 1500, 100))
      expect(spoken('pleasure')).toBe(
        `Desideri, ${eur('250,00')} da spendere, spesi ${eur('100,00')} su ${eur('555,00')}. ` +
          `Hai ancora ${eur('455,00')} di budget, ma solo ${eur('250,00')} di entrate. Se li spendi, non risparmi nulla.`,
      )
      cleanup()
      setup(month(1000, 300, 40), { pct: { essentials: 70, pleasure: 0, savings: 30 } })
      expect(spoken('pleasure')).toBe(`Desideri, ${eur('40,00')} oltre il budget. Budget allo 0%: ogni spesa lo supera.`)
    })

    it('righe e barre non sono controlli e non ricevono il focus', () => {
      setup(month(1000, 900, 0))
      expect(document.querySelectorAll('[data-bucket] button, [data-bucket] [tabindex], [data-bucket] [role="button"]')).toHaveLength(0)
    })
  })

  it('nessuna violazione axe: oltre il budget, Risparmio negativo, nota e senza entrate', async () => {
    setup(month(1000, 800, 800))
    expect(await axeViolations()).toEqual([])
    cleanup()
    setup(month(1850, 1500, 100))
    expect(await axeViolations()).toEqual([])
    cleanup()
    setup(month(0, 100, 0))
    expect(await axeViolations()).toEqual([])
  })
})
