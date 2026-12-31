import { type Bucket, CATEGORY_BUCKET, type SpendingBucket } from '@/config/categories'
import type { Transaction } from '@/data/db'

/** Dalla più recente; a parità di data, l'ultima inserita prima. */
export function newestFirst(txs: Transaction[]): Transaction[] {
  return [...txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
}

/** Ideale del bucket in centesimi: percentuale × entrate del mese. */
export function idealCents(pct: number, incomeCents: number): number {
  return Math.round((pct * incomeCents) / 100)
}

interface MonthTotals {
  income: number
  /** Essenziali e Piacere: speso. Risparmi: entrate − speso, può essere negativo. */
  buckets: Record<Bucket, number>
}

/** Totali del mese in centesimi. */
export function monthTotals(txs: Transaction[]): MonthTotals {
  const spent: Record<SpendingBucket, number> = { essentials: 0, pleasure: 0 }
  let income = 0
  for (const t of txs) {
    if (t.kind === 'income') income += t.amountCents
    else spent[CATEGORY_BUCKET.get(t.categoryId)!] += t.amountCents
  }
  return { income, buckets: { ...spent, savings: income - spent.essentials - spent.pleasure } }
}

interface CategoryTotal {
  categoryId: string
  bucket: SpendingBucket
  cents: number
}

/** Categorie con spese nel mese, tutte insieme e dalla più alta. */
export function categoryRanking(txs: Transaction[]): CategoryTotal[] {
  const sums = new Map<string, number>()
  for (const t of txs) {
    if (t.kind === 'expense') sums.set(t.categoryId, (sums.get(t.categoryId) ?? 0) + t.amountCents)
  }
  return [...sums]
    .map(([categoryId, cents]) => ({ categoryId, bucket: CATEGORY_BUCKET.get(categoryId)!, cents }))
    .sort((a, b) => b.cents - a.cents)
}

/** Quota sul totale speso, arrotondata all'intero: "45%"; sotto lo 0,5% "meno dell'1%". */
export function shareLabel(cents: number, totalCents: number): string {
  const pct = Math.round((cents / totalCents) * 100)
  return pct === 0 ? "meno dell'1%" : `${pct}%`
}
