import type { Bucket, SpendingBucket } from '@/config/categories'
import { idealCents } from '@/features/month/summary'

// Barre del mese: valori e larghezze di ogni bucket sulla scala delle entrate. Funzioni pure, senza React:
// il componente disegna solo ciò che restituiscono (design del change budget-bars).

/** Necessità e Desideri: quanto resta, o lo sforamento oltre l'obiettivo. */
export type SpendingStatus = { kind: 'left'; cents: number } | { kind: 'over'; cents: number }

/** Risparmio: sopra l'obiettivo, uguale, o quanto manca (anche con risparmio negativo). */
export type SavingsStatus = { kind: 'above'; cents: number } | { kind: 'reached' } | { kind: 'below'; cents: number }

export interface BarRow<S> {
  /** Speso; per il Risparmio entrate − spese, anche negativo. */
  amountCents: number
  /** Percentuale × entrate. */
  targetCents: number
  /** Larghezza della barra in frazione delle entrate, da 0 a 1. */
  bar: number
  /** Larghezza del riquadro in frazione delle entrate. */
  box: number
  /** L'importo supera le entrate: la barra si ferma a 1 e sfuma. */
  overflow: boolean
  status: S
}

export interface BarRows {
  essentials: BarRow<SpendingStatus>
  pleasure: BarRow<SpendingStatus>
  savings: BarRow<SavingsStatus>
  /** Spese − entrate se positivo, altrimenti 0: il Risparmio negativo cambiato di segno. */
  overIncomeCents: number
}

export interface BarInput {
  /** Maggiore di zero: con entrate a zero le barre non si calcolano. */
  incomeCents: number
  spentCents: Record<SpendingBucket, number>
  /** Interi, somma 100. */
  pct: Record<Bucket, number>
}

export function barRows({ incomeCents, spentCents, pct }: BarInput): BarRows {
  const savingsCents = incomeCents - spentCents.essentials - spentCents.pleasure

  function row<S>(amountCents: number, bucket: Bucket, status: (targetCents: number) => S): BarRow<S> {
    const targetCents = idealCents(pct[bucket], incomeCents)
    return {
      amountCents,
      targetCents,
      bar: Math.min(Math.max(amountCents, 0) / incomeCents, 1),
      box: pct[bucket] / 100,
      overflow: amountCents > incomeCents,
      status: status(targetCents),
    }
  }

  // Restano: mai più delle entrate rimaste, così il testo non dà un permesso che le entrate non coprono
  const spending = (b: SpendingBucket) =>
    row<SpendingStatus>(spentCents[b], b, (target) =>
      spentCents[b] > target
        ? { kind: 'over', cents: spentCents[b] - target }
        : { kind: 'left', cents: Math.max(0, Math.min(target - spentCents[b], savingsCents)) },
    )

  return {
    essentials: spending('essentials'),
    pleasure: spending('pleasure'),
    savings: row<SavingsStatus>(savingsCents, 'savings', (target) =>
      savingsCents > target
        ? { kind: 'above', cents: savingsCents - target }
        : savingsCents === target
          ? { kind: 'reached' }
          : { kind: 'below', cents: target - savingsCents },
    ),
    overIncomeCents: Math.max(0, -savingsCents),
  }
}
