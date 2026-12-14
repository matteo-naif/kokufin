import { WarningIcon } from '@phosphor-icons/react'
import type { CSSProperties, ReactNode } from 'react'
import { secondaryButtonClass } from '@/components/styles'
import { BUCKETS, type Bucket, type SpendingBucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import { monthTotals } from '@/features/month/summary'
import { assignSquares, EPS, type Segment, type Square, zoneTexts } from '@/features/month/waffle'
import { formatCents } from '@/lib/money'

interface Props {
  txs: Transaction[]
  pct: Record<Bucket, number>
  /** Mese chiuso: la zona Risparmio dice il risparmio e se l'obiettivo è raggiunto. */
  closed: boolean
  onAddIncome: () => void
}

/** Righe della sezione "Oltre le entrate": oltre questo numero di caselle la riga resta piena. */
const OVER_INCOME_MAX = 10

const NAME = new Map(BUCKETS.map((b) => [b.id, b.name]))

// Caselle: spazio tra uno e l'altro obbligatorio, i due marroni hanno solo 2,8:1 tra loro (design)
const gridClass = 'grid grid-cols-10 gap-1'
// Caselle 2:1, larghe il doppio dell'altezza: la griglia è alta la metà di una di quadrati (design).
// Su una casella bassa il riempimento si legge meglio da sinistra che dal basso
const squareClass = 'flex aspect-[2/1] overflow-hidden rounded border'
// Il valore della casella cambia con le entrate: le larghezze passano al nuovo valore, senza animazione se ridotte
const segmentClass = 'h-full shrink-0 transition-[width] duration-300 ease-out motion-reduce:transition-none'

const FILL: Record<SpendingBucket, string> = { essentials: 'bg-waffle-essentials', pleasure: 'bg-waffle-pleasure' }

/** Sforamento: righe diagonali nel colore della zona e nel secondo colore del tema, mai solo colore. */
function stripes(bucket: SpendingBucket): CSSProperties {
  return {
    backgroundImage: `repeating-linear-gradient(45deg, var(--color-waffle-${bucket}) 0 2px, var(--color-waffle-stripe) 2px 4px)`,
  }
}

/** Percentuale con il segno meno tipografico, come gli importi. */
function percent(value: number) {
  return `${value}%`.replace('-', '−')
}

/**
 * Waffle del mese (spec monthly-overview): 100 caselle che valgono insieme le entrate, divise in tre zone.
 * Posizioni e testi vengono da funzioni pure (waffle.ts); qui si disegnano soltanto.
 */
export default function MonthWaffle({ txs, pct, closed, onAddIncome }: Props) {
  const totals = monthTotals(txs)
  const income = totals.income
  const spent = totals.buckets.essentials + totals.buckets.pleasure

  // Senza entrate la scala è nulla: griglia vuota e invito, nessuna stima dai mesi precedenti
  if (income === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div data-empty-grid aria-hidden="true" className={`${gridClass} max-w-80`}>
          {Array.from({ length: 100 }, (_, i) => (
            <div key={i} data-square className={`${squareClass} border-dashed border-waffle-empty-border`} />
          ))}
        </div>
        <p className="text-text-secondary">
          Spese registrate: {formatCents(spent)}. Aggiungi le entrate del mese per vedere la divisione.
        </p>
        <button type="button" onClick={onAddIncome} className={`${secondaryButtonClass} self-start`}>
          Aggiungi entrata
        </button>
      </div>
    )
  }

  const input = { incomeCents: income, spentCents: { essentials: totals.buckets.essentials, pleasure: totals.buckets.pleasure }, pct }
  const layout = assignSquares(input)
  const texts = zoneTexts(input)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        {/* Entrate: il 100% delle caselle. Il mese è già nel titolo della schermata */}
        <p className="flex flex-wrap justify-between gap-x-4">
          <span className="font-semibold">Entrate</span>
          <span className="whitespace-nowrap font-semibold text-text-secondary">{formatCents(income)}</span>
        </p>
        <p className="text-text-secondary">1 casella = {formatCents(layout.squareValueCents)}</p>
      </div>

      <ul aria-label="Zone delle entrate" className="flex max-w-80 flex-col gap-4">
        {layout.zones.map(({ bucket, start, size }) => {
          const name = NAME.get(bucket)!
          let amount: string
          let status: ReactNode
          let sentence: string
          if (bucket === 'savings') {
            const s = texts.savings
            if (closed) {
              // A mese chiuso tutto il crema, anche nelle altre zone, è risparmio
              amount = `Risparmio ${formatCents(s.restCents)}`
              status = s.reached
                ? `${percent(s.shownPct)} delle entrate, obiettivo raggiunto`
                : `${percent(s.shownPct)} delle entrate, sotto il ${pct.savings}%`
              sentence = `${name}, ${formatCents(s.restCents)}, ${status}`
            } else {
              amount = `Rimasto finora ${formatCents(s.restCents)}`
              status = s.dentCents > 0 ? `Zona risparmio intaccata di ${formatCents(s.dentCents)}` : 'Zona risparmio intatta'
              sentence = `${name}, ${pct.savings}%, rimasto finora ${formatCents(s.restCents)}, ${String(status).toLowerCase()}`
            }
          } else {
            const t = texts[bucket]
            amount = `${formatCents(t.spentCents)} / ${formatCents(t.budgetCents)}`
            const over = `${formatCents(t.overCents)} oltre il ${pct[bucket]}%`
            // Lo sforamento è l'unico avviso: testo più icona, oltre alle righe delle caselle
            status =
              t.overCents > 0 ? (
                <>
                  <WarningIcon className="shrink-0" />
                  {over}
                </>
              ) : (
                `Restano ${formatCents(t.leftCents)}`
              )
            sentence = `${name}, ${formatCents(t.spentCents)} su ${formatCents(t.budgetCents)}, ${
              t.overCents > 0 ? over : `restano ${formatCents(t.leftCents)}`
            }`
          }
          return (
            <li key={bucket} data-zone={bucket}>
              {/* Una frase per zona allo screen reader; caselle e testi visibili sono nascosti, così non si ripetono */}
              <span className="sr-only">{sentence}</span>
              <div data-visible aria-hidden="true" className="flex flex-col gap-2">
                <p className="flex flex-wrap justify-between gap-x-4">
                  <span className="font-semibold">
                    {name} · {pct[bucket]}%
                  </span>
                  <span className="whitespace-nowrap font-semibold text-text-secondary">{amount}</span>
                </p>
                {size > 0 && (
                  <div className={gridClass}>
                    {layout.squares.slice(start, start + size).map((q, i) => (
                      <WaffleSquare key={i} square={q} />
                    ))}
                  </div>
                )}
                <p className="flex items-center gap-1">{status}</p>
              </div>
            </li>
          )
        })}
      </ul>

      {layout.overIncomeUnits > EPS && <OverIncome units={layout.overIncomeUnits} cents={spent - income} />}
    </div>
  )
}

function WaffleSquare({ square }: { square: Square }) {
  return (
    <div data-square className={`${squareClass} border-waffle-empty-border bg-waffle-empty`}>
      {square.segments.map((s) => (
        <WaffleSegment key={`${s.bucket}-${s.invading}`} segment={s} />
      ))}
    </div>
  )
}

function WaffleSegment({ segment: s }: { segment: Segment }) {
  return (
    <div
      data-segment
      data-invading={s.invading}
      className={`${segmentClass} ${s.invading ? '' : FILL[s.bucket]}`}
      style={{ width: `${s.amount * 100}%`, ...(s.invading && stripes(s.bucket)) }}
    />
  )
}

/** Spese oltre le entrate: una riga di caselle rosse al massimo, e sempre il testo. */
function OverIncome({ units, cents }: { units: number; cents: number }) {
  const count = Math.min(Math.ceil(units - EPS), OVER_INCOME_MAX)
  return (
    <div data-over-income className="flex max-w-80 flex-col gap-2">
      <p className="font-semibold">Oltre le entrate</p>
      <div aria-hidden="true" className={gridClass}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} data-square className={`${squareClass} border-waffle-over`}>
            <div data-segment className={`${segmentClass} bg-waffle-over`} style={{ width: `${Math.min(1, units - i) * 100}%` }} />
          </div>
        ))}
      </div>
      <p className="flex items-center gap-1">
        <WarningIcon className="shrink-0" />+{formatCents(cents)} oltre le entrate
      </p>
    </div>
  )
}
