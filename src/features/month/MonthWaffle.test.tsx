// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthWaffle from '@/features/month/MonthWaffle'
import { axeViolations } from '@/lib/axe'

afterEach(cleanup)

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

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

function setup(txs: Transaction[], { closed = false, pct = PCT } = {}) {
  const onAddIncome = vi.fn()
  const view = render(
    <IconProvider>
      <main>
        <MonthWaffle txs={txs} pct={pct} closed={closed} onAddIncome={onAddIncome} />
      </main>
    </IconProvider>,
  )
  return { onAddIncome, rerender: view.rerender }
}

const NBSP = ' '
const eur = (s: string) => `${s}${NBSP}€`
// getByText normalizza gli spazi: lo spazio non separabile diventa uno spazio normale
const eurText = (s: string) => `${s} €`

function zone(bucket: Bucket) {
  return document.querySelector<HTMLElement>(`[data-zone="${bucket}"]`)!
}

/** Testo visibile della zona: intestazione e stato, senza la frase per lo screen reader. */
function visible(bucket: Bucket) {
  return zone(bucket).querySelector<HTMLElement>('[data-visible]')!.textContent
}

/** Frase letta dallo screen reader per la zona. */
function spoken(bucket: Bucket) {
  return zone(bucket).querySelector<HTMLElement>('.sr-only')!.textContent
}

function squares(bucket: Bucket) {
  return [...zone(bucket).querySelectorAll<HTMLElement>('[data-square]')]
}

function segments(square: HTMLElement) {
  return [...square.querySelectorAll<HTMLElement>('[data-segment]')]
}

function overSection() {
  return document.querySelector<HTMLElement>('[data-over-income]')
}

describe('MonthWaffle', () => {
  it('inizio mese: entrate, valore della casella, tre zone vuote e i loro testi', () => {
    setup(month(2000, 0, 0))
    expect(screen.getByText('Entrate').parentElement!.textContent).toBe(`Entrate${eur('2.000,00')}`)
    expect(screen.getByText(`1 casella = ${eurText('20,00')}`)).toBeTruthy()
    expect([squares('essentials').length, squares('pleasure').length, squares('savings').length]).toEqual([50, 30, 20])
    for (const b of ['essentials', 'pleasure', 'savings'] as const) for (const q of squares(b)) expect(segments(q)).toEqual([])
    expect(visible('essentials')).toBe(`Necessità · 50%${eur('0,00')} / ${eur('1.000,00')}Restano ${eur('1.000,00')}`)
    expect(visible('pleasure')).toBe(`Desideri · 30%${eur('0,00')} / ${eur('600,00')}Restano ${eur('600,00')}`)
    expect(visible('savings')).toBe(`Risparmio · 20%Rimasto finora ${eur('2.000,00')}Zona risparmio intatta`)
    expect(overSection()).toBeNull()
  })

  it('spesa minore di una casella: la prima casella è piena per un quarto da sinistra', () => {
    setup(month(2000, 5, 0))
    const [first, second] = squares('essentials')
    expect(segments(first).map((s) => s.style.width)).toEqual(['25%'])
    expect(first.className).toContain('aspect-[2/1]')
    expect(segments(second)).toEqual([])
    expect(visible('essentials')).toContain(`${eur('5,00')} / ${eur('1.000,00')}`)
  })

  it('cascata Necessità → Desideri → Risparmio: sforamento a righe, testi e icona di avviso', () => {
    setup(month(2000, 1300, 500))
    const pleasure = squares('pleasure')
    expect(pleasure.slice(0, 25).every((q) => segments(q)[0]?.dataset.invading === 'false')).toBe(true)
    expect(pleasure.slice(25).every((q) => segments(q)[0]?.dataset.invading === 'true')).toBe(true)
    expect(squares('savings').slice(0, 10).every((q) => segments(q)[0]?.dataset.invading === 'true')).toBe(true)
    expect(squares('savings').slice(10).every((q) => segments(q).length === 0)).toBe(true)
    // le righe diagonali usano i token del tema
    expect(segments(pleasure[25])[0].style.backgroundImage).toContain('var(--color-waffle-essentials)')
    expect(segments(pleasure[25])[0].style.backgroundImage).toContain('var(--color-waffle-stripe)')

    expect(visible('essentials')).toContain(`${eur('300,00')} oltre il 50%`)
    expect(zone('essentials').querySelector('[data-visible] svg')).toBeTruthy()
    expect(visible('pleasure')).toContain(`Restano ${eur('100,00')}`)
    expect(zone('pleasure').querySelector('[data-visible] svg')).toBeNull()
    expect(visible('savings')).toBe(`Risparmio · 20%Rimasto finora ${eur('200,00')}Zona risparmio intaccata di ${eur('200,00')}`)
  })

  it('oltre le entrate entro una riga: 5 caselle rosse e il testo, rimasto negativo', () => {
    setup(month(2000, 1500, 600))
    const over = overSection()!
    expect(over.textContent).toContain('Oltre le entrate')
    expect(over.textContent).toContain(`+${eur('100,00')} oltre le entrate`)
    expect(over.querySelectorAll('[data-square]')).toHaveLength(5)
    expect(over.querySelector('[data-segment]')!.className).toContain('bg-waffle-over')
    expect(visible('savings')).toContain(`Rimasto finora −${eur('100,00')}`)
  })

  it('oltre le entrate per più di una riga: riga piena di 10 caselle', () => {
    setup(month(2000, 1800, 600))
    const over = overSection()!
    expect(over.querySelectorAll('[data-square]')).toHaveLength(10)
    expect([...over.querySelectorAll<HTMLElement>('[data-segment]')].map((s) => s.style.width)).toEqual(Array(10).fill('100%'))
    expect(over.textContent).toContain(`+${eur('400,00')} oltre le entrate`)
  })

  it('oltre le entrate con una parte frazionaria: l\'ultima casella è parziale', () => {
    setup(month(2000, 1500, 510))
    const widths = [...overSection()!.querySelectorAll<HTMLElement>('[data-segment]')].map((s) => s.style.width)
    expect(widths).toEqual(['50%'])
  })

  it('mese chiuso in regola e sotto l\'obiettivo', () => {
    setup(month(2000, 900, 500), { closed: true })
    expect(visible('savings')).toBe(`Risparmio · 20%Risparmio ${eur('600,00')}30% delle entrate, obiettivo raggiunto`)
    cleanup()
    setup(month(2000, 1104, 500), { closed: true })
    expect(visible('savings')).toBe(`Risparmio · 20%Risparmio ${eur('396,00')}19% delle entrate, sotto il 20%`)
  })

  it('entrate a zero: griglia tratteggiata, spese registrate e pulsante "Aggiungi entrata"', async () => {
    const { onAddIncome } = setup(month(0, 120, 0))
    const grid = document.querySelector<HTMLElement>('[data-empty-grid]')!
    expect(grid.querySelectorAll('[data-square]')).toHaveLength(100)
    expect(grid.querySelector('[data-square]')!.className).toContain('border-dashed')
    expect(screen.getByText(`Spese registrate: ${eurText('120,00')}. Aggiungi le entrate del mese per vedere la divisione.`)).toBeTruthy()
    expect(screen.queryByText(/1 casella =/)).toBeNull()
    expect(document.querySelector('[data-zone]')).toBeNull()
    expect(overSection()).toBeNull()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Aggiungi entrata' }))
    expect(onAddIncome).toHaveBeenCalled()
  })

  it('entrata extra a metà mese: nuovo valore della casella e meno caselle per la stessa spesa', () => {
    const { rerender } = setup(month(2000, 500, 0))
    expect(squares('essentials').filter((q) => segments(q).length).length).toBe(25)
    rerender(
      <IconProvider>
        <main>
          <MonthWaffle txs={[...month(2000, 500, 0), tx(500, 'extra', 'income')]} pct={PCT} closed={false} onAddIncome={() => {}} />
        </main>
      </IconProvider>,
    )
    expect(screen.getByText(`1 casella = ${eurText('25,00')}`)).toBeTruthy()
    expect(squares('essentials').filter((q) => segments(q).length).length).toBe(20)
    expect(visible('essentials')).toContain(`/ ${eur('1.250,00')}`)
  })

  it('il rimborso conta come entrata', () => {
    setup([...month(2000, 0, 0), tx(50, 'refunds', 'income')])
    expect(screen.getByText('Entrate').parentElement!.textContent).toBe(`Entrate${eur('2.050,00')}`)
    expect(screen.getByText(`1 casella = ${eurText('20,50')}`)).toBeTruthy()
  })

  it('percentuali non multiple di 10 e zona allo 0%', () => {
    setup(month(2000, 0, 0), { pct: { essentials: 35, pleasure: 25, savings: 40 } })
    expect([squares('essentials').length, squares('pleasure').length, squares('savings').length]).toEqual([35, 25, 40])
    cleanup()
    setup(month(2000, 0, 0), { pct: { essentials: 70, pleasure: 0, savings: 30 } })
    expect(squares('pleasure')).toHaveLength(0)
    expect(visible('pleasure')).toContain('Desideri · 0%')
  })

  it('transizione dei segmenti, senza animazione con la riduzione delle animazioni', () => {
    setup(month(2000, 100, 0))
    const seg = segments(squares('essentials')[0])[0]
    expect(seg.className).toContain('transition-[width]')
    expect(seg.className).toContain('motion-reduce:transition-none')
  })

  it('screen reader: una frase per zona, griglie e testi visibili nascosti', () => {
    setup(month(2000, 1100, 200))
    expect(spoken('essentials')).toBe(`Necessità, ${eur('1.100,00')} su ${eur('1.000,00')}, ${eur('100,00')} oltre il 50%`)
    expect(spoken('pleasure')).toBe(`Desideri, ${eur('200,00')} su ${eur('600,00')}, restano ${eur('400,00')}`)
    expect(spoken('savings')).toBe(`Risparmio, 20%, rimasto finora ${eur('700,00')}, zona risparmio intatta`)
    for (const b of ['essentials', 'pleasure', 'savings'] as const) {
      expect(zone(b).querySelector('[data-visible]')!.getAttribute('aria-hidden')).toBe('true')
    }
    const list = screen.getByRole('list', { name: 'Zone delle entrate' })
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent?.length)).toHaveLength(3)
  })

  it('zone e caselle non sono controlli e non ricevono il focus', () => {
    setup(month(2000, 1100, 200))
    expect(document.querySelectorAll('[data-zone] button, [data-zone] [tabindex], [data-zone] [role="button"]')).toHaveLength(0)
  })

  it('nessuna violazione axe, con sforamento, oltre le entrate e senza entrate', async () => {
    setup(month(2000, 1800, 600))
    expect(await axeViolations()).toEqual([])
    cleanup()
    setup(month(0, 120, 0))
    expect(await axeViolations()).toEqual([])
  })
})
