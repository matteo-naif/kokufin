import { WarningIcon } from '@phosphor-icons/react'
import type { CSSProperties, ReactNode } from 'react'
import { secondaryButtonClass } from '@/components/styles'
import { BUCKETS, type Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import { type BarRow, barRows, type SavingsStatus, type SpendingStatus } from '@/features/month/bars'
import { monthTotals } from '@/features/month/summary'
import { formatCents } from '@/lib/money'

interface Props {
  txs: Transaction[]
  pct: Record<Bucket, number>
  onAddIncome: () => void
}

const NAME = new Map(BUCKETS.map((b) => [b.id, b.name]))

const nameClass = 'font-heading font-bold'
const rowHeadClass = 'flex flex-wrap justify-between gap-x-4'
// Le entrate cambiano la scala: barre e riquadri passano alla nuova larghezza, senza animazione se ridotte
const widthTransition = 'transition-[width] duration-300 ease-out motion-reduce:transition-none'

/** Stato negativo: righe diagonali rosse su tutta la barra, così lo stato non dipende dal solo colore. */
const STRIPES: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(45deg, var(--color-bar-negative) 0 5px, var(--color-bar-stripe) 5px 7px)',
}

/** Barra oltre le entrate: si ferma al 100% e sfuma a destra, così si capisce che continua. */
const FADE: CSSProperties = {
  maskImage: 'linear-gradient(to right, black calc(100% - 1.5rem), transparent)',
}

const percent = (fraction: number) => `${+(fraction * 100).toFixed(4)}%`

interface Status {
  /** Testo visibile, con l'iniziale maiuscola. */
  text: string
  negative: boolean
}

function spendingStatus(s: SpendingStatus): Status {
  return s.kind === 'over'
    ? { text: `Sforato di ${formatCents(s.cents)}`, negative: true }
    : { text: `Restano ${formatCents(s.cents)}`, negative: false }
}

function savingsStatus(s: SavingsStatus): Status {
  if (s.kind === 'above') return { text: `+${formatCents(s.cents)} sull'obiettivo`, negative: false }
  if (s.kind === 'reached') return { text: 'Obiettivo raggiunto', negative: false }
  return { text: `Mancano ${formatCents(s.cents)}`, negative: true }
}

/**
 * Barre del mese (spec monthly-overview): una barra per bucket sulla scala delle entrate, con il riquadro
 * dell'obiettivo. Valori e larghezze vengono da funzioni pure (bars.ts); qui si disegnano soltanto.
 */
export default function MonthBars({ txs, pct, onAddIncome }: Props) {
  const totals = monthTotals(txs)
  const income = totals.income

  // Senza entrate non c'è scala né obiettivo: solo gli importi spesi, nessuna stima dai mesi precedenti
  if (income === 0) {
    return (
      <div className="flex flex-col gap-4">
        <Income cents={0} note="Nessuna entrata: obiettivi non calcolabili" />
        <ul aria-label="Bucket del mese" className="flex flex-col gap-4">
          {BUCKETS.map(({ id, name }) => {
            const value = id === 'savings' ? 'Non calcolabile' : formatCents(totals.buckets[id])
            return (
              <BucketRow key={id} bucket={id} sentence={`${name}, ${id === 'savings' ? 'non calcolabile' : value}`}>
                <p className={rowHeadClass}>
                  <span className={nameClass}>{name}</span>
                  <span className="whitespace-nowrap">{value}</span>
                </p>
              </BucketRow>
            )
          })}
        </ul>
        <button type="button" onClick={onAddIncome} className={`${secondaryButtonClass} self-start`}>
          Aggiungi entrata
        </button>
      </div>
    )
  }

  const rows = barRows({
    incomeCents: income,
    spentCents: { essentials: totals.buckets.essentials, pleasure: totals.buckets.pleasure },
    pct,
  })

  return (
    <div className="flex flex-col gap-4">
      <Income
        cents={income}
        note={
          rows.overIncomeCents > 0 && (
            <>
              <WarningIcon className="shrink-0" />
              Hai speso {formatCents(rows.overIncomeCents)} più delle entrate
            </>
          )
        }
      />
      <ul aria-label="Bucket del mese" className="flex flex-col gap-4">
        <Bar bucket="essentials" row={rows.essentials} status={spendingStatus(rows.essentials.status)} />
        <Bar bucket="pleasure" row={rows.pleasure} status={spendingStatus(rows.pleasure.status)} />
        <Bar bucket="savings" row={rows.savings} status={savingsStatus(rows.savings.status)} />
      </ul>
    </div>
  )
}

/** Riga delle Entrate: testo normale, letto così com'è dallo screen reader. */
function Income({ cents, note }: { cents: number; note: ReactNode }) {
  return (
    <div data-income className="flex flex-col gap-1">
      <p className={rowHeadClass}>
        <span className={nameClass}>Entrate</span>
        <span className="whitespace-nowrap">{formatCents(cents)}</span>
      </p>
      {/* Riga sua, allineata a destra: un avviso lungo non spinge l'importo a capo */}
      {note && <p className="flex items-center justify-end gap-1 text-right text-sm">{note}</p>}
    </div>
  )
}

/** Riga di un bucket: una frase allo screen reader, la parte visibile nascosta così non si ripete. */
function BucketRow({ bucket, sentence, children }: { bucket: Bucket; sentence: string; children: ReactNode }) {
  return (
    <li data-bucket={bucket}>
      <span className="sr-only">{sentence}</span>
      <div data-visible aria-hidden="true" className="flex flex-col gap-2">
        {children}
      </div>
    </li>
  )
}

function Bar({ bucket, row, status }: { bucket: Bucket; row: BarRow<SpendingStatus | SavingsStatus>; status: Status }) {
  const name = NAME.get(bucket)!
  const amounts = `${formatCents(row.amountCents)} / ${formatCents(row.targetCents)}`
  // Risparmio sotto l'obiettivo e non positivo: niente da disegnare, lo dice il bordo rosso del riquadro
  const emptyAlert = status.negative && row.bar === 0
  return (
    <BucketRow
      bucket={bucket}
      sentence={`${name}, ${formatCents(row.amountCents)} su ${formatCents(row.targetCents)}, ${status.text.charAt(0).toLowerCase()}${status.text.slice(1)}`}
    >
      <div className={rowHeadClass}>
        <span className={nameClass}>{name}</span>
        <div className="flex flex-col items-end text-right">
          <p className="flex items-center gap-1">
            {status.negative && <WarningIcon className="shrink-0" />}
            {status.text}
          </p>
          <p className="text-sm text-text-secondary">{amounts}</p>
        </div>
      </div>
      {/* 100% della larghezza = entrate del mese, per tutte le barre */}
      <div className="relative h-3">
        {row.bar > 0 && (
          <div
            data-bar
            data-negative={status.negative}
            data-fade={row.overflow}
            // Raggio del riquadro (rounded) meno il suo bordo: la curva combacia con l'interno del bordo
            className={`absolute inset-y-0 left-0 rounded-[calc(0.25rem-1px)] ${widthTransition} ${status.negative ? '' : 'bg-bar-fill'}`}
            style={{ width: percent(row.bar), ...(status.negative && STRIPES), ...(row.overflow && FADE) }}
          />
        )}
        {/* Riquadro sopra la barra: il suo bordo fa da tacca dell'obiettivo. Il filo esterno lo separa dalla barra.
            Con box-content il bordo sta fuori dalla larghezza: sborda di 1px per lato e non copre la barra */}
        <div
          data-box
          data-negative={emptyAlert}
          className={`absolute -inset-y-px -left-px box-content rounded border shadow-[0_0_0_1px_var(--color-bar-gap)] ${widthTransition} ${
            emptyAlert ? 'border-bar-negative' : 'border-bar-box'
          }`}
          style={{ width: percent(row.box) }}
        />
      </div>
    </BucketRow>
  )
}
