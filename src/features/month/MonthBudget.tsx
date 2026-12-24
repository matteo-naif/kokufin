import { WarningIcon } from '@phosphor-icons/react'
import type { CSSProperties, ReactNode } from 'react'
import { secondaryButtonClass } from '@/components/styles'
import { BUCKETS, type Bucket, type SpendingBucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import { budgetRows, type SavingsStatus, type SpendingRow } from '@/features/month/budget'
import { monthTotals } from '@/features/month/summary'
import { formatCents } from '@/lib/money'

interface Props {
  txs: Transaction[]
  pct: Record<Bucket, number>
  /** Mese chiuso (isMonthClosed): il resto diventa "non spesi". */
  closed: boolean
  onAddIncome: () => void
}

const NAME = new Map(BUCKETS.map((b) => [b.id, b.name]))
const SPENDING: SpendingBucket[] = ['essentials', 'pleasure']
/** Colore del bucket: lo stesso che poi lo distingue nel resto dell'app. */
const FILL: Record<SpendingBucket, string> = { essentials: 'bg-primary', pleasure: 'bg-chart-soft' }

const nameClass = 'font-heading font-bold'
const secondaryClass = 'text-sm text-text-secondary'
// Le entrate cambiano la scala: riempimenti e tacche passano alla nuova posizione, senza animazione se ridotte
const transition = 'transition-all duration-300 ease-out motion-reduce:transition-none'

/** Oltre il budget: righe diagonali rosse, così lo stato non dipende dal solo colore. */
const STRIPES: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(45deg, var(--color-bar-negative) 0 5px, var(--color-bar-stripe) 5px 7px)',
}

const percent = (fraction: number) => `${+(fraction * 100).toFixed(4)}%`
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

function savingsText(s: SavingsStatus): { text: string; negative: boolean } {
  if (s.kind === 'above') return { text: `+${formatCents(s.cents)} sull'obiettivo`, negative: false }
  if (s.kind === 'reached') return { text: 'Obiettivo raggiunto', negative: false }
  return { text: `Mancano ${formatCents(s.cents)}`, negative: true }
}

/**
 * Riepilogo "Quanto resta" (spec monthly-overview): per Necessità e Desideri il resto in grande e la barra
 * con la tacca del budget, sulla scala delle entrate; il Risparmio in un riquadro. Valori e frazioni vengono
 * da funzioni pure (budget.ts); qui si compongono i testi e si disegna.
 */
export default function MonthBudget({ txs, pct, closed, onAddIncome }: Props) {
  const totals = monthTotals(txs)
  const income = totals.income

  // Senza entrate non c'è scala né budget: solo gli importi spesi, nessuna stima dai mesi precedenti
  if (income === 0) {
    return (
      <div className="flex flex-col gap-5">
        <Income cents={0} />
        <ul aria-label="Bucket del mese" className="flex flex-col gap-5">
          {SPENDING.map((b) => {
            const name = NAME.get(b)!
            const spent = formatCents(totals.buckets[b])
            return (
              <BucketRow key={b} bucket={b} sentence={`${name}, ${spent} spesi`}>
                <Head name={name} amount={spent} caption="spesi" alert={false} />
              </BucketRow>
            )
          })}
        </ul>
        <div data-savings className="flex flex-col gap-2 rounded-field bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <span className={nameClass}>Risparmio</span>
            <button type="button" onClick={onAddIncome} className={`${secondaryButtonClass} ml-auto bg-bg`}>
              Aggiungi entrata
            </button>
          </div>
          <p className={secondaryClass}>Aggiungi un'entrata per calcolare budget e risparmio</p>
        </div>
      </div>
    )
  }

  const rows = budgetRows({
    incomeCents: income,
    spentCents: { essentials: totals.buckets.essentials, pleasure: totals.buckets.pleasure },
    pct,
  })
  const savings = savingsText(rows.savings.status)

  return (
    <div className="flex flex-col gap-5">
      <Income
        cents={income}
        note={rows.overIncomeCents > 0 && `Hai speso ${formatCents(rows.overIncomeCents)} più delle entrate`}
      />
      <ul aria-label="Bucket del mese" className="flex flex-col gap-5">
        {SPENDING.map((b) => (
          <Spending key={b} bucket={b} row={rows[b]} closed={closed} />
        ))}
      </ul>
      {/* Testo normale, letto così com'è dallo screen reader */}
      <div data-savings className="flex flex-col gap-1 rounded-field bg-surface p-4">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className={nameClass}>Risparmio</span>
          <span className="ml-auto whitespace-nowrap">{formatCents(rows.savings.cents)}</span>
        </p>
        <p className={`flex items-center gap-1 ${secondaryClass}`}>
          {savings.negative && <WarningIcon className="shrink-0 text-error" />}
          {savings.text}
        </p>
      </div>
    </div>
  )
}

/** Riga delle Entrate: testo normale, letto così com'è dallo screen reader. */
function Income({ cents, note }: { cents: number; note?: ReactNode }) {
  return (
    <div data-income className="flex flex-col gap-1">
      <p className="flex flex-wrap justify-between gap-x-4">
        <span className={nameClass}>Entrate</span>
        <span className="ml-auto whitespace-nowrap">{formatCents(cents)}</span>
      </p>
      {/* Riga sua, allineata a destra: un avviso lungo non spinge l'importo a capo */}
      {note && <p className="text-right text-sm">{note}</p>}
    </div>
  )
}

/** Riga di un bucket: una frase allo screen reader, la parte visibile nascosta così non si ripete. */
function BucketRow({ bucket, sentence, children }: { bucket: SpendingBucket; sentence: string; children: ReactNode }) {
  return (
    <li data-bucket={bucket}>
      <span className="sr-only">{sentence}</span>
      <div data-visible aria-hidden="true" className="flex flex-col gap-2">
        {children}
      </div>
    </li>
  )
}

/** Nome a sinistra; numero grande e didascalia a destra, che vanno a capo a destra se non c'è posto. */
function Head({ name, amount, caption, alert }: { name: string; amount: string; caption: string; alert: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
      <span className={`${nameClass} flex items-center gap-1`}>
        {name}
        {alert && <WarningIcon className="shrink-0 text-error" />}
      </span>
      <div className="ml-auto flex flex-col items-end text-right">
        <span data-amount className={`text-[1.75rem] leading-tight font-semibold whitespace-nowrap ${alert ? 'text-error' : ''}`}>
          {amount}
        </span>
        <span className={secondaryClass}>{caption}</span>
      </div>
    </div>
  )
}

function Spending({ bucket, row, closed }: { bucket: SpendingBucket; row: SpendingRow; closed: boolean }) {
  const name = NAME.get(bucket)!
  const { status } = row
  const over = status.kind === 'over'
  // Budget allo 0%: niente barra, il numero è lo speso (oltre il budget se maggiore di zero)
  const noBudget = row.tick === 0
  const amount = formatCents(status.cents)
  const caption = over ? 'oltre il budget' : noBudget ? 'spesi' : closed ? 'non spesi' : 'da spendere'
  const detail = noBudget
    ? 'Budget allo 0%: ogni spesa lo supera.'
    : `Spesi ${formatCents(row.spentCents)} su ${formatCents(row.budgetCents)}`
  // Il resto è limitato dalle entrate e non dal budget: la nota lo spiega
  const note =
    status.kind === 'left' && status.cents < status.roomCents
      ? status.cents === 0
        ? `Hai ancora ${formatCents(status.roomCents)} di budget, ma le entrate sono finite.`
        : `Hai ancora ${formatCents(status.roomCents)} di budget, ma solo ${amount} di entrate. Se li spendi, non risparmi nulla.`
      : null
  const sentence =
    `${name}, ${amount} ${caption}` + (noBudget ? `. ${detail}` : `, ${lowerFirst(detail)}`) + (note ? `. ${note}` : '')

  return (
    <BucketRow bucket={bucket} sentence={sentence}>
      <Head name={name} amount={amount} caption={caption} alert={over} />
      {!noBudget && (
        // 100% della larghezza = entrate del mese, per le due barre
        <div data-track className="relative h-5 rounded-full border border-border">
          <div className="absolute inset-0 overflow-hidden rounded-full">
            {row.solid > 0 && (
              <div
                data-solid
                className={`absolute inset-y-0 left-0 ${FILL[bucket]} ${transition}`}
                style={{ width: percent(row.solid) }}
              />
            )}
            {row.striped > 0 && (
              <div
                data-striped
                className={`absolute inset-y-0 ${transition}`}
                style={{ left: percent(row.solid), width: percent(row.striped), ...STRIPES }}
              />
            )}
          </div>
          {/* Tacca del budget: 4 px oltre la barra sopra e sotto; l'alone la separa dal riempimento */}
          <div
            data-tick
            className={`absolute -inset-y-[5px] w-[3px] -translate-x-1/2 bg-text shadow-[0_0_0_1px_var(--color-bar-gap)] ${transition}`}
            style={{ left: percent(row.tick) }}
          />
        </div>
      )}
      <p className={secondaryClass}>{detail}</p>
      {note && (
        <p data-note className={secondaryClass}>
          {note}
        </p>
      )}
    </BucketRow>
  )
}
