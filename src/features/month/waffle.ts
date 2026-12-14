import { BUCKETS, type Bucket, type SpendingBucket } from '@/config/categories'
import { idealCents } from '@/features/month/summary'

// Waffle del mese: 100 caselle che valgono insieme le entrate. Funzioni pure, senza React:
// il componente disegna solo ciò che restituiscono (design del change add-monthly-waffle-50-30-20).

/** Sotto questa soglia un segmento non si crea e uno spazio libero conta come pieno. */
export const EPS = 1e-9

const SQUARES = 100

export interface Segment {
  bucket: SpendingBucket
  /** Frazione della casella, 0 < amount ≤ 1. */
  amount: number
  /** Sforamento fuori dalla zona propria: si disegna a righe diagonali. */
  invading: boolean
}

export interface Square {
  /** Zona a cui appartiene la casella. */
  zone: Bucket
  /** Segmenti affiancati da sinistra, somma ≤ 1. */
  segments: Segment[]
}

export interface Zone {
  bucket: Bucket
  start: number
  size: number
}

export interface WaffleLayout {
  /** Entrate ÷ 100, non arrotondato. */
  squareValueCents: number
  zones: Zone[]
  /** Sempre 100. */
  squares: Square[]
  /** Unità nella griglia, al massimo 100. */
  spentUnits: number
  /** 100 − spentUnits. */
  remainingUnits: number
  /** Unità oltre il 100°, senza limite. */
  overIncomeUnits: number
}

export interface WaffleInput {
  /** Maggiore di zero: con entrate a zero il waffle non si calcola. */
  incomeCents: number
  spentCents: Record<SpendingBucket, number>
  /** Interi, somma 100. */
  pct: Record<Bucket, number>
}

const SPENDING: SpendingBucket[] = ['essentials', 'pleasure']

function zonesOf(pct: Record<Bucket, number>): Zone[] {
  let start = 0
  return BUCKETS.map(({ id }) => {
    const zone = { bucket: id, start, size: pct[id] }
    start += pct[id]
    return zone
  })
}

/** Assegna ogni unità di spesa a una casella: zona propria, poi sforamento in avanti, poi dall'inizio. */
export function assignSquares({ incomeCents, spentCents, pct }: WaffleInput): WaffleLayout {
  const zones = zonesOf(pct)
  const squares: Square[] = Array.from({ length: SQUARES }, (_, i) => ({
    zone: zones.find((z) => i >= z.start && i < z.start + z.size)!.bucket,
    segments: [],
  }))
  const used = (q: Square) => q.segments.reduce((sum, s) => sum + s.amount, 0)

  // Versa `units` nelle caselle con spazio libero da `from` a `to` escluso; restituisce ciò che non entra
  function pour(bucket: SpendingBucket, units: number, from: number, to: number, invading: boolean): number {
    for (let i = from; i < to && units > EPS; i++) {
      const amount = Math.min(1 - used(squares[i]), units)
      if (amount <= EPS) continue
      squares[i].segments.push({ bucket, amount, invading })
      units -= amount
    }
    return units > EPS ? units : 0
  }

  const units = (b: SpendingBucket) => (spentCents[b] * SQUARES) / incomeCents
  const zone = (b: SpendingBucket) => zones.find((z) => z.bucket === b)!

  for (const b of SPENDING) pour(b, Math.min(units(b), zone(b).size), zone(b).start, zone(b).start + zone(b).size, false)
  for (const b of SPENDING) {
    const { start, size } = zone(b)
    const rest = pour(b, units(b) - Math.min(units(b), size), start + size, SQUARES, true)
    pour(b, rest, 0, SQUARES, true)
  }

  const total = units('essentials') + units('pleasure')
  const spentUnits = Math.min(total, SQUARES)
  return {
    squareValueCents: incomeCents / SQUARES,
    zones,
    squares,
    spentUnits,
    remainingUnits: SQUARES - spentUnits,
    overIncomeUnits: Math.max(0, total - SQUARES),
  }
}

export interface SpendingZoneText {
  budgetCents: number
  spentCents: number
  /** Speso − budget se positivo, altrimenti 0. */
  overCents: number
  /** Il minore tra budget − speso e entrate − tutte le spese, mai sotto zero. */
  leftCents: number
}

export interface SavingsZoneText {
  budgetCents: number
  /** Entrate − tutte le spese: "Rimasto finora" nel mese aperto, "Risparmio" nel mese chiuso. Può essere negativo. */
  restCents: number
  /** Quanto le spese entrano nella zona Risparmio, al massimo il suo budget. */
  dentCents: number
  /** Risparmio sulle entrate, troncato all'intero. */
  shownPct: number
  /** Risparmio almeno pari alla percentuale della zona, con confronto esatto. */
  reached: boolean
}

/** Valori dei testi di stato, in centesimi, calcolati dai movimenti e mai dalle caselle. */
export function zoneTexts({ incomeCents, spentCents, pct }: WaffleInput): Record<SpendingBucket, SpendingZoneText> & { savings: SavingsZoneText } {
  const totalSpent = spentCents.essentials + spentCents.pleasure
  const restCents = incomeCents - totalSpent
  const spending = (b: SpendingBucket): SpendingZoneText => {
    const budgetCents = idealCents(pct[b], incomeCents)
    return {
      budgetCents,
      spentCents: spentCents[b],
      overCents: Math.max(0, spentCents[b] - budgetCents),
      leftCents: Math.max(0, Math.min(budgetCents - spentCents[b], restCents)),
    }
  }
  const essentials = spending('essentials')
  const pleasure = spending('pleasure')
  const savingsBudget = idealCents(pct.savings, incomeCents)
  return {
    essentials,
    pleasure,
    savings: {
      budgetCents: savingsBudget,
      restCents,
      dentCents: Math.min(Math.max(0, totalSpent - essentials.budgetCents - pleasure.budgetCents), savingsBudget),
      shownPct: Math.trunc((restCents * 100) / incomeCents),
      reached: restCents * 100 >= pct.savings * incomeCents,
    },
  }
}
