import type { Bucket, SpendingBucket } from '@/config/categories'
import { budgetRows } from '@/features/month/budget'

// Mini-grafico di un mese in "Vai al mese": una barra sola, lunga quanto le entrate del mese
// (design del change month-picker-bars). Funzione pura: il dialog disegna soltanto.

export interface MiniBar {
  /** Frazioni delle entrate, da 0 a 1, nell'ordine della barra; la somma non supera 1. */
  essentials: number
  pleasure: number
  /** Spesa oltre la somma delle quote di Necessità e Desideri: il risparmio intaccato, a righe rosse. */
  over: number
  /** Un budget superato o l'obiettivo di risparmio mancato. */
  alert: boolean
}

interface MiniBarInput {
  incomeCents: number
  spentCents: Record<SpendingBucket, number>
  /** Interi, somma 100. */
  pct: Record<Bucket, number>
}

/** Barra del mese; `null` con entrate a zero, che non danno una scala. */
export function miniBar({ incomeCents, spentCents, pct }: MiniBarInput): MiniBar | null {
  if (incomeCents === 0) return null
  const n = spentCents.essentials / incomeCents
  const nd = (spentCents.essentials + spentCents.pleasure) / incomeCents
  const cut = (pct.essentials + pct.pleasure) / 100
  const essentials = Math.min(n, cut)
  const rows = budgetRows({ incomeCents, spentCents, pct })
  return {
    essentials,
    pleasure: Math.min(nd, cut) - essentials,
    over: Math.max(0, Math.min(nd, 1) - cut),
    alert:
      rows.essentials.status.kind === 'over' || rows.pleasure.status.kind === 'over' || rows.savings.status.kind === 'below',
  }
}
