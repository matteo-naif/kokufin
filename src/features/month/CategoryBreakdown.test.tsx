// @vitest-environment jsdom
import { HouseIcon } from '@phosphor-icons/react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import IconProvider from '@/components/IconProvider'
import type { Transaction } from '@/data/db'
import CategoryBreakdown from '@/features/month/CategoryBreakdown'

afterEach(cleanup)

let nextId = 1
function tx(amountCents: number, categoryId: string, kind: Transaction['kind'] = 'expense'): Transaction {
  return { id: nextId++, date: '2026-11-10', amountCents, kind, categoryId }
}

// 1.162,59 € in 12 categorie, Casa 520 €; le ultime sette valgono 243,09 € (21%)
const NOVEMBER = [
  tx(185000, 'salary', 'income'),
  tx(52000, 'housing'),
  tx(12150, 'groceries'),
  tx(11800, 'utilities'),
  tx(9000, 'transport'),
  tx(7000, 'health'),
  tx(4000, 'restaurants'),
  tx(2000, 'restaurants'),
  tx(5000, 'phone-internet'),
  tx(4000, 'insurance'),
  tx(3500, 'entertainment'),
  tx(3000, 'travel'),
  tx(2000, 'clothing'),
  tx(809, 'subscriptions'),
]

// 100 € in sette categorie: le ultime due valgono 0,40 € ciascuna (0,4%), insieme 0,8%
const SMALL = [
  tx(5000, 'housing'),
  tx(1600, 'groceries'),
  tx(1500, 'utilities'),
  tx(1000, 'transport'),
  tx(820, 'health'),
  tx(40, 'restaurants'),
  tx(40, 'travel'),
]

const list = () => screen.getByRole('list', { name: 'Spese per categoria' })
const rows = () => within(list()).getAllByRole('listitem')
// Righe delle categorie, senza quella del pulsante
const categoryRows = () => rows().filter((li) => !li.querySelector('button'))
const more = () => within(list()).getByRole('button')

function setup(txs: Transaction[], month = '2026-11') {
  const view = render(<CategoryBreakdown txs={txs} month={month} />, { wrapper: IconProvider })
  return { ...view, user: userEvent.setup() }
}

describe('CategoryBreakdown', () => {
  // Spec category-breakdown, scenario "Titolo"
  it('il titolo dice il totale speso, sotto il numero di categorie', () => {
    setup(NOVEMBER)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Hai speso 1.162,59\u00a0€')
    expect(screen.getByText('In 12 categorie. Percentuali sul totale speso.')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Hai speso 1.162,59\u00a0€' })).toBeTruthy()
  })

  it('con una sola categoria il sottotitolo dice "categoria"', () => {
    setup([tx(500, 'gifts')])
    expect(screen.getByText('In 1 categoria. Percentuali sul totale speso.')).toBeTruthy()
  })

  // Spec category-breakdown, scenario "Riga di una categoria"
  it('ogni riga ha icona nel cerchio del bucket, nome, bucket, importo e percentuale', () => {
    setup(NOVEMBER)
    const [first] = categoryRows()
    expect(first.textContent).toBe('Casa (affitto/mutuo) Necessità 520,00\u00a0€ 45%')
    const circle = first.firstElementChild as HTMLElement
    expect(circle.getAttribute('aria-hidden')).toBe('true')
    expect(circle.className).toContain('bg-primary')
    expect(circle.style.width).toBe('2.75rem')
    const { container } = render(<HouseIcon />, { wrapper: IconProvider })
    expect(circle.querySelector('svg')!.innerHTML).toBe(container.querySelector('svg')!.innerHTML)
  })

  it('un solo elenco dalla categoria più alta, con i bucket mescolati, senza barre', () => {
    setup(SMALL.slice(0, 5).concat(tx(1700, 'gifts')))
    expect(categoryRows().map((li) => li.textContent!.split(' Necessità')[0].split(' Desideri')[0])).toEqual([
      'Casa (affitto/mutuo)',
      'Regali',
      'Spesa alimentare',
      'Bollette',
      'Trasporti',
    ])
    expect(within(categoryRows()[1]).getByText('Desideri')).toBeTruthy()
    expect(list().querySelector('[style*="width"]:not([data-category-icon])')).toBeNull()
  })

  // Spec category-breakdown, scenario "Percentuale piccola"
  it('sotto lo 0,5% la percentuale dice "meno dell\'1%"', async () => {
    const { user } = setup(SMALL)
    await user.click(more())
    expect(categoryRows().at(-1)!.textContent).toBe("Viaggi Desideri 0,40\u00a0€ meno dell'1%")
  })

  // Spec category-breakdown, scenario "Altre categorie"
  it('dopo le prime cinque c\'è "Altre 7 categorie" con totale e percentuale; il tocco le mostra tutte', async () => {
    const { user } = setup(NOVEMBER)
    expect(categoryRows()).toHaveLength(5)
    expect(more().getAttribute('aria-expanded')).toBe('false')
    expect(more().textContent).toBe('Altre 7 categorie 243,09\u00a0€ 21%')

    await user.click(more())
    expect(categoryRows()).toHaveLength(12)
    expect(more().getAttribute('aria-expanded')).toBe('true')
    expect(more().textContent).toBe('Mostra solo le prime 5')
    // Il focus resta sul pulsante, ora in fondo all'elenco
    expect(document.activeElement).toBe(more())
    expect(rows().at(-1)!.contains(more())).toBe(true)

    await user.click(more())
    expect(categoryRows()).toHaveLength(5)
    expect(document.activeElement).toBe(more())
  })

  it('la percentuale delle altre si calcola sulla loro somma, non sommando gli arrotondamenti', () => {
    setup(SMALL)
    expect(more().textContent).toBe('Altre 2 categorie 0,80\u00a0€ 1%')
  })

  it('con sei categorie la riga dice "Un\'altra categoria"', () => {
    setup(SMALL.slice(0, 6))
    expect(more().textContent).toBe("Un'altra categoria 0,40\u00a0€ meno dell'1%")
  })

  // Spec category-breakdown, scenario "Poche categorie"
  it('con cinque categorie o meno si vedono tutte, senza la riga per aprire le altre', () => {
    setup(SMALL.slice(0, 5))
    expect(categoryRows()).toHaveLength(5)
    expect(within(list()).queryByRole('button')).toBeNull()
  })

  // Spec category-breakdown, scenario "Cambio di mese"
  it('cambiando mese con l\'elenco aperto mostra il nuovo mese con l\'elenco richiuso', async () => {
    const { user, rerender } = setup(NOVEMBER)
    await user.click(more())
    rerender(<CategoryBreakdown txs={SMALL} month="2026-10" />)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Hai speso 100,00\u00a0€')
    expect(categoryRows()).toHaveLength(5)
    expect(more().getAttribute('aria-expanded')).toBe('false')
    // Tornando al mese di prima l'elenco resta chiuso
    rerender(<CategoryBreakdown txs={NOVEMBER} month="2026-11" />)
    expect(more().getAttribute('aria-expanded')).toBe('false')
  })

  // Spec category-breakdown, scenario "Nessuna spesa"
  it('mese senza spese: un solo testo al posto dell\'elenco', () => {
    setup([tx(200000, 'salary', 'income')])
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByRole('heading')).toBeNull()
    expect(screen.getByText('Nessuna spesa a Novembre 2026.')).toBeTruthy()
  })

  // Spec category-breakdown, scenario "Lettura"; spec accessibility, "Grafico per chi non lo vede"
  it('lo screen reader trova un elenco ul con tutti i valori in testo e icone nascoste', () => {
    setup(NOVEMBER)
    expect(list().tagName).toBe('UL')
    for (const li of categoryRows()) {
      expect(li.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2) // cerchio e icona
      expect(li.textContent).toMatch(/^.+ (Necessità|Desideri) .+€ (\d+%|meno dell'1%)$/)
    }
  })
})
