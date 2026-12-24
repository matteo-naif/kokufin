import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db, transactionsInYear } from '@/data/db'

beforeEach(() => db.transactions.clear())

describe('transactionsInYear', () => {
  it("prende i movimenti dal 1° gennaio al 31 dicembre, non quelli degli anni vicini", async () => {
    for (const date of ['2025-12-31', '2026-01-01', '2026-07-15', '2026-12-31', '2027-01-01']) {
      await db.transactions.add({ date, amountCents: 100, kind: 'expense', categoryId: 'housing' })
    }
    const dates = (await transactionsInYear(2026)).map((t) => t.date).sort()
    expect(dates).toEqual(['2026-01-01', '2026-07-15', '2026-12-31'])
  })
})
