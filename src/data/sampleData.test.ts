import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CATEGORY_BUCKET, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/config/categories'
import { db } from '@/data/db'
import { loadSampleData, sampleTransactions } from '@/data/sampleData'
import { monthOf } from '@/lib/dates'

/** Totali di ogni mese in centesimi, dal mese più vecchio. */
function totals(todayIso: string) {
  const months = new Map<string, { income: number; essentials: number; pleasure: number }>()
  for (const t of sampleTransactions(todayIso)) {
    const month = months.get(monthOf(t.date)) ?? { income: 0, essentials: 0, pleasure: 0 }
    months.set(monthOf(t.date), month)
    if (t.kind === 'income') month.income += t.amountCents
    else month[CATEGORY_BUCKET.get(t.categoryId) as 'essentials' | 'pleasure'] += t.amountCents
  }
  return [...months.values()]
}

describe('sampleTransactions', () => {
  it.each([
    ['2026-12-31', ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']],
    ['2027-02-10', ['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02']],
  ])('copre sei mesi fino a quello di oggi (%s)', (todayIso, months) => {
    expect([...new Set(sampleTransactions(todayIso).map((t) => monthOf(t.date)))]).toEqual(months)
  })

  // Spec backup, scenario "Nessuna data futura"
  it.each(['2026-12-01', '2026-12-05', '2026-12-31'])('non ha date dopo oggi (%s)', (todayIso) => {
    const dates = sampleTransactions(todayIso).map((t) => t.date)
    expect(dates.filter((d) => d > todayIso)).toEqual([])
    expect(dates.some((d) => monthOf(d) === '2026-12')).toBe(true)
  })

  it('usa solo date esistenti, anche a febbraio, importi interi positivi e categorie del tipo giusto', () => {
    const ids = {
      income: INCOME_CATEGORIES.map((c) => c.id),
      expense: EXPENSE_CATEGORIES.map((c) => c.id),
    }
    for (const t of sampleTransactions('2027-02-28')) {
      expect(new Date(`${t.date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(t.date)
      expect(Number.isInteger(t.amountCents) && t.amountCents > 0).toBe(true)
      expect(ids[t.kind]).toContain(t.categoryId)
    }
  })

  // Quote più alte e più basse tra i modelli delle Preferenze: gli stati si vedono con ognuno
  it('ha un mese senza entrate, uno con Desideri e uno con Necessità oltre il budget; gli altri nel budget', () => {
    const states = totals('2026-12-31').map(({ income, essentials, pleasure }) => {
      if (income === 0) return 'no-income'
      if (pleasure > income * 0.3 && essentials <= income * 0.5) return 'pleasure-over'
      if (essentials > income * 0.6 && pleasure <= income * 0.2) return 'essentials-over'
      return essentials <= income * 0.5 && pleasure <= income * 0.2 ? 'ok' : 'altro'
    })
    expect(states).toEqual(['ok', 'no-income', 'pleasure-over', 'ok', 'essentials-over', 'ok'])
  })
})

describe('loadSampleData', () => {
  const old = { id: 7, date: '2026-10-01', amountCents: 100, kind: 'expense', categoryId: 'gifts' } as const
  beforeEach(async () => {
    await db.transactions.clear()
    await db.transactions.add(old)
  })

  it('sostituisce i movimenti e conserva le impostazioni', async () => {
    const settings = { id: 'default' as const, idealPct: { essentials: 60, pleasure: 20, savings: 20 }, soundsEnabled: false }
    await db.settings.put(settings)
    await loadSampleData()
    const saved = await db.transactions.toArray()
    expect(saved.some((t) => t.id === old.id)).toBe(false)
    expect(saved).toEqual(sampleTransactions().map((t) => ({ ...t, id: expect.any(Number) })))
    expect(await db.settings.toArray()).toEqual([settings])
  })

  it('se il salvataggio fallisce i movimenti restano quelli di prima', async () => {
    const bulkAdd = vi.spyOn(db.transactions, 'bulkAdd').mockRejectedValue(new Error('QuotaExceededError'))
    await expect(loadSampleData()).rejects.toThrow()
    bulkAdd.mockRestore()
    expect(await db.transactions.toArray()).toEqual([old])
  })
})
