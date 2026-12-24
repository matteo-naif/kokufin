import { describe, expect, it } from 'vitest'
import type { Transaction } from '@/data/db'
import { categoryRanking, idealCents, monthTotals, newestFirst, shareLabel } from '@/features/month/summary'

let nextId = 1
function tx(date: string, amountCents: number, categoryId: string, kind: Transaction['kind'] = 'expense'): Transaction {
  return { id: nextId++, date, amountCents, kind, categoryId }
}

describe('newestFirst', () => {
  it('ordina dalla più recente, a parità di data per inserimento', () => {
    const a = tx('2026-11-02', 100, 'groceries')
    const b = tx('2026-11-20', 100, 'groceries')
    const c = tx('2026-11-02', 100, 'groceries')
    expect(newestFirst([a, b, c])).toEqual([b, c, a])
  })
})

describe('idealCents', () => {
  it('ideale = percentuale × entrate', () => {
    expect(idealCents(30, 200000)).toBe(60000)
    expect(idealCents(33, 1001)).toBe(330)
    expect(idealCents(50, 0)).toBe(0)
  })
})

describe('monthTotals', () => {
  it('somma entrate e spese; Risparmi = entrate − Essenziali − Piacere', () => {
    const totals = monthTotals([
      tx('2026-11-01', 200000, 'salary', 'income'),
      tx('2026-11-02', 5000, 'extra', 'income'),
      tx('2026-11-03', 60000, 'housing'),
      tx('2026-11-04', 4550, 'groceries'),
      tx('2026-11-05', 3000, 'restaurants'),
    ])
    expect(totals).toEqual({
      income: 205000,
      buckets: { essentials: 64550, pleasure: 3000, savings: 137450 },
    })
  })

  it('esempio della spec: 1800 − 200 − 23 = 1577', () => {
    const totals = monthTotals([
      tx('2026-11-25', 180000, 'salary', 'income'),
      tx('2026-11-25', 20000, 'utilities'),
      tx('2026-11-25', 2300, 'gifts'),
    ])
    expect(totals.buckets.savings).toBe(157700)
  })

  it('il risparmio è negativo se le spese superano le entrate', () => {
    expect(monthTotals([tx('2026-11-01', 10000, 'salary', 'income'), tx('2026-11-02', 12000, 'housing')]).buckets.savings).toBe(-2000)
  })

  it('con nessun movimento restituisce zeri', () => {
    expect(monthTotals([])).toEqual({
      income: 0,
      buckets: { essentials: 0, pleasure: 0, savings: 0 },
    })
  })
})

describe('categoryRanking', () => {
  it('un solo elenco con le categorie di tutti i bucket, dalla più alta, senza le entrate', () => {
    const txs = [
      tx('2026-11-01', 200000, 'salary', 'income'),
      tx('2026-11-02', 1000, 'entertainment'),
      tx('2026-11-03', 4200, 'restaurants'),
      tx('2026-11-04', 800, 'restaurants'),
      tx('2026-11-05', 4000, 'travel'),
      tx('2026-11-06', 9999, 'housing'),
    ]
    expect(categoryRanking(txs)).toEqual([
      { categoryId: 'housing', bucket: 'essentials', cents: 9999 },
      { categoryId: 'restaurants', bucket: 'pleasure', cents: 5000 },
      { categoryId: 'travel', bucket: 'pleasure', cents: 4000 },
      { categoryId: 'entertainment', bucket: 'pleasure', cents: 1000 },
    ])
  })

  it('mese senza spese → elenco vuoto', () => {
    expect(categoryRanking([tx('2026-11-01', 100, 'salary', 'income')])).toEqual([])
  })
})

describe('shareLabel', () => {
  // Spec category-breakdown, scenario "Riga di una categoria": 520 € su 1.162,59 € = 44,73%
  it('percentuale sul totale, arrotondata all\'intero', () => {
    expect(shareLabel(52000, 116259)).toBe('45%')
    expect(shareLabel(1, 2)).toBe('50%')
    expect(shareLabel(100, 100)).toBe('100%')
  })

  // Spec category-breakdown, scenario "Percentuale piccola"
  it('sotto lo 0,5% dice "meno dell\'1%", da 0,5% dice 1%', () => {
    expect(shareLabel(49, 10000)).toBe("meno dell'1%")
    expect(shareLabel(50, 10000)).toBe('1%')
  })
})
