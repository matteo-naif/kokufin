import type { Bucket, SpendingBucket } from '@/config/categories'
import { idealCents } from '@/features/month/summary'

// Riepilogo "Quanto resta": valori, stati e frazioni della barra di ogni bucket sulla scala delle entrate.
// Funzioni pure, senza React: il componente compone i testi e disegna soltanto (design del change budget-left).

/** Necessità e Desideri: quanto resta, o l'eccesso oltre il budget. */
export type SpendingStatus =
  /** `cents`: il resto, limitato dalle entrate rimaste. `roomCents`: budget − speso. */
  | { kind: 'left'; cents: number; roomCents: number }
  | { kind: 'over'; cents: number }

/** Risparmio: sopra l'obiettivo, uguale, o quanto manca (anche con risparmio negativo). */
export type SavingsStatus = { kind: 'above'; cents: number } | { kind: 'reached' } | { kind: 'below'; cents: number }

export interface SpendingRow {
  spentCents: number
  /** Percentuale × entrate. */
  budgetCents: number
  status: SpendingStatus
  /** Frazioni delle entrate, da 0 a 1: parte piena fino alla tacca, parte a righe oltre la tacca (somma al massimo 1). */
  solid: number
  striped: number
  /** Posizione della tacca del budget. */
  tick: number
}

export interface SavingsRow {
  /** Entrate − spese, anche negativo. */
  cents: number
  targetCents: number
  status: SavingsStatus
}

export interface BudgetRows {
  essentials: SpendingRow
  pleasure: SpendingRow
  savings: SavingsRow
  /** Spese − entrate se positivo, altrimenti 0: il Risparmio negativo cambiato di segno. */
  overIncomeCents: number
}

export interface BudgetInput {
  /** Maggiore di zero: con entrate a zero il riepilogo non si calcola. */
  incomeCents: number
  spentCents: Record<SpendingBucket, number>
  /** Interi, somma 100. */
  pct: Record<Bucket, number>
}

export function budgetRows({ incomeCents, spentCents, pct }: BudgetInput): BudgetRows {
  const savingsCents = incomeCents - spentCents.essentials - spentCents.pleasure

  function spending(bucket: SpendingBucket): SpendingRow {
    const spent = spentCents[bucket]
    const budgetCents = idealCents(pct[bucket], incomeCents)
    // Il budget non supera mai le entrate, quindi la parte piena resta entro 1; le righe si fermano a 1
    const solid = Math.min(spent, budgetCents) / incomeCents
    return {
      spentCents: spent,
      budgetCents,
      // Resto: mai più delle entrate rimaste, così il numero non dà un permesso che le entrate non coprono
      status:
        spent > budgetCents
          ? { kind: 'over', cents: spent - budgetCents }
          : { kind: 'left', cents: Math.max(0, Math.min(budgetCents - spent, savingsCents)), roomCents: budgetCents - spent },
      solid,
      striped: Math.max(0, Math.min(spent / incomeCents, 1) - solid),
      tick: pct[bucket] / 100,
    }
  }

  const targetCents = idealCents(pct.savings, incomeCents)
  return {
    essentials: spending('essentials'),
    pleasure: spending('pleasure'),
    savings: {
      cents: savingsCents,
      targetCents,
      status:
        savingsCents > targetCents
          ? { kind: 'above', cents: savingsCents - targetCents }
          : savingsCents === targetCents
            ? { kind: 'reached' }
            : { kind: 'below', cents: targetCents - savingsCents },
    },
    overIncomeCents: Math.max(0, -savingsCents),
  }
}
