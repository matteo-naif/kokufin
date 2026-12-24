import { CaretLeftIcon, CaretRightIcon, WarningIcon } from '@phosphor-icons/react'
import { type CSSProperties, type RefObject, useEffect, useId, useRef, useState } from 'react'
import { secondaryButtonClass } from '@/components/styles'
import { BUCKETS, type Bucket, type SpendingBucket } from '@/config/categories'
import { type Transaction, transactionsInYear } from '@/data/db'
import { budgetRows, type SavingsStatus, type SpendingRow } from '@/features/month/budget'
import { type MiniBar, miniBar } from '@/features/month/miniBar'
import { STRIPES } from '@/features/month/stripes'
import { monthTotals } from '@/features/month/summary'
import { isMonthClosed, monthLabel } from '@/lib/dates'
import { formatCents } from '@/lib/money'

interface Props {
  open: boolean
  month: string // YYYY-MM mostrato nella schermata
  /** Percentuali attuali, usate per tutti i mesi come nel riepilogo. */
  pct: Record<Bucket, number>
  onSelect: (month: string) => void
  onClose: () => void
  /** Elemento che riceve di nuovo il focus alla chiusura. */
  returnFocusRef: RefObject<HTMLElement | null>
}

// Nome breve dei mesi ("gen", "feb", …): alcune versioni di Intl aggiungono il punto finale
const shortMonth = new Intl.DateTimeFormat('it-IT', { month: 'short' })
const SHORT_MONTHS = Array.from({ length: 12 }, (_, i) => shortMonth.format(new Date(2026, i)).replace('.', ''))

const iconButton = 'flex size-11 items-center justify-center rounded-full border border-border'
// Celle alte almeno 64 px: con o senza barra la griglia non salta quando arrivano i dati.
// Il mese mostrato ha 2 px di bordo primario verso l'interno (bordo + ring), senza spostare il contenuto
const cellClass = 'flex min-h-16 flex-col justify-between gap-1 rounded-field border p-2 text-left font-semibold'
const currentCellClass = `${cellClass} border-primary bg-dialog-selected ring-1 ring-primary ring-inset`
const otherCellClass = `${cellClass} border-border`
// Tre colonne finché la cella è larga almeno 3,75rem, poi due: con il carattere oltre circa il 150%
// tre non bastano. Mai una sola: la larghezza minima non supera metà riga
const gridClass =
  'grid grid-cols-[repeat(auto-fill,minmax(clamp((100%_-_1rem)/3,3.75rem,(100%_-_0.5rem)/2),1fr))] gap-2'

const NAME = new Map(BUCKETS.map((b) => [b.id, b.name]))
const SPENDING: SpendingBucket[] = ['essentials', 'pleasure']

/** Legenda della barra: l'ordine scritto, così i tratti non si distinguono solo per colore (WCAG 1.4.1). */
const LEGEND = [
  { name: 'Necessità', swatch: 'bg-primary' },
  { name: 'Desideri', swatch: 'bg-chart-soft' },
  { name: 'Risparmio', swatch: 'border border-border bg-dialog' },
]

const percent = (fraction: number) => `${+(fraction * 100).toFixed(4)}%`

// Stesse parole del riepilogo del mese (MonthBudget)
function spendingText(row: SpendingRow, closed: boolean): string {
  const { status } = row
  const caption =
    status.kind === 'over' ? 'oltre il budget' : row.tick === 0 ? 'spesi' : closed ? 'non spesi' : 'da spendere'
  return `${formatCents(status.cents)} ${caption}`
}

function savingsText(s: SavingsStatus): string {
  if (s.kind === 'above') return `+${formatCents(s.cents)} sull'obiettivo`
  if (s.kind === 'reached') return 'obiettivo raggiunto'
  return `mancano ${formatCents(s.cents)}`
}

interface Cell {
  /** Nome accessibile: comincia con mese e anno, così chi cerca un mese passa oltre senza ascoltare il resto. */
  label: string
  bar: MiniBar | null
  noIncome: boolean
}

function monthCell(month: string, txs: Transaction[], pct: Record<Bucket, number>): Cell {
  const name = monthLabel(month)
  if (txs.length === 0) return { label: `${name}, nessun movimento`, bar: null, noIncome: false }
  const totals = monthTotals(txs)
  if (totals.income === 0) return { label: `${name}, nessuna entrata`, bar: null, noIncome: true }
  const input = {
    incomeCents: totals.income,
    spentCents: { essentials: totals.buckets.essentials, pleasure: totals.buckets.pleasure },
    pct,
  }
  const rows = budgetRows(input)
  const closed = isMonthClosed(month)
  const parts = [
    ...SPENDING.map((b) => `${NAME.get(b)}, ${spendingText(rows[b], closed)}`),
    `${NAME.get('savings')}, ${savingsText(rows.savings.status)}`,
  ]
  return { label: `${name}: ${parts.join('; ')}`, bar: miniBar(input), noIncome: false }
}

/**
 * Barra del mese, lunga quanto le entrate: Necessità, Desideri, la spesa che intacca il risparmio a righe,
 * poi il vuoto di ciò che resta. 2 px del colore di fondo separano i tratti: affiancati, Necessità e
 * Desideri non arrivano a 3:1 (WCAG 1.4.11), così ogni tratto confina con il fondo.
 */
function Bar({ bar }: { bar: MiniBar }) {
  const segments: { id: string; left: number; width: number; className: string; style?: CSSProperties }[] = [
    { id: 'essentials', left: 0, width: bar.essentials, className: 'bg-primary' },
    { id: 'pleasure', left: bar.essentials, width: bar.pleasure, className: 'bg-chart-soft' },
    { id: 'over', left: bar.essentials + bar.pleasure, width: bar.over, className: '', style: STRIPES },
  ]
  return (
    <span data-bar aria-hidden="true" className="relative block h-3 w-full overflow-hidden rounded-full border border-border bg-dialog">
      {segments
        .filter((s) => s.width > 0)
        .map((s) => (
          <span
            key={s.id}
            data-segment={s.id}
            className={`absolute inset-y-0 ${s.className} ${s.left > 0 ? 'border-l-2 border-dialog' : ''}`}
            style={{ left: percent(s.left), width: percent(s.width), ...s.style }}
          />
        ))}
    </span>
  )
}

/**
 * Dialog "Vai al mese": anno con le frecce e i 12 mesi in tre colonne. Il focus entra sul mese
 * mostrato, resta nel dialog (showModal) e torna su returnFocusRef alla chiusura, con o senza scelta.
 */
export default function MonthPickerDialog({ open, month, pct, onSelect, onClose, returnFocusRef }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const shownYear = Number(month.slice(0, 4))
  const [year, setYear] = useState(shownYear)
  // Testo della regione live: vuoto all'apertura, così l'anno si annuncia solo quando cambia con le frecce
  const [announced, setAnnounced] = useState('')
  // A ogni apertura si riparte dall'anno del mese mostrato. Si imposta durante il render,
  // non in un effetto: così il focus iniziale trova già la griglia dell'anno giusto
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setYear(shownYear)
      setAnnounced('')
    }
  }

  // Movimenti dell'anno mostrato, letti all'apertura e a ogni cambio di anno.
  // Finché non arrivano le celle hanno solo il nome
  const [loaded, setLoaded] = useState<{ year: number; txs: Transaction[] } | null>(null)
  useEffect(() => {
    if (!open) return
    let current = true // ignora risposte arrivate dopo un altro cambio di anno
    transactionsInYear(year).then((txs) => {
      if (current) setLoaded({ year, txs })
    })
    return () => {
      current = false
    }
  }, [open, year])
  const byMonth = new Map<string, Transaction[]>()
  if (loaded?.year === year) {
    for (const t of loaded.txs) {
      const key = t.date.slice(0, 7)
      byMonth.set(key, [...(byMonth.get(key) ?? []), t])
    }
  }

  function showYear(next: number) {
    setYear(next)
    setAnnounced(String(next))
  }

  useEffect(() => {
    if (!open) {
      if (dialogRef.current!.open) dialogRef.current!.close()
      return
    }
    if (dialogRef.current!.open) return // StrictMode esegue l'effetto due volte
    // Focus sul mese evidenziato, o sul primo se l'anno non lo contiene. Con autofocus ci pensa showModal:
    // un solo spostamento del focus. Un focus() dopo showModal lo sposterebbe due volte, e TalkBack
    // rileggerebbe il dialog a ogni spostamento
    const grid = gridRef.current!
    grid.querySelector('[autofocus]')?.removeAttribute('autofocus')
    ;(grid.querySelector('[aria-current]') ?? grid.querySelector('button'))!.setAttribute('autofocus', '')
    dialogRef.current!.showModal()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        onClose()
        returnFocusRef.current?.focus()
      }}
      className="m-auto w-full max-w-sm rounded-dialog bg-dialog p-6 text-text backdrop:bg-scrim"
    >
      <h2 id={titleId} className="mb-4 text-xl font-bold">
        Vai al mese
      </h2>
      <div className="mb-4 flex items-center justify-between gap-2">
        <button type="button" aria-label={`Mostra il ${year - 1}`} onClick={() => showYear(year - 1)} className={iconButton}>
          <CaretLeftIcon />
        </button>
        <p className="text-lg font-bold">{year}</p>
        <button type="button" aria-label={`Mostra il ${year + 1}`} onClick={() => showYear(year + 1)} className={iconButton}>
          <CaretRightIcon />
        </button>
      </div>
      {/* Chi usa lo screen reader sente il nuovo anno dopo le frecce, non all'apertura */}
      <p aria-live="polite" className="sr-only">
        {announced}
      </p>
      <div ref={gridRef} className={`mb-4 ${gridClass}`}>
        {SHORT_MONTHS.map((short, i) => {
          const value = `${year}-${String(i + 1).padStart(2, '0')}`
          const current = value === month
          const cell = loaded?.year === year ? monthCell(value, byMonth.get(value) ?? [], pct) : null
          return (
            <button
              key={value}
              type="button"
              // Nome completo con l'anno e lo stato del mese: contiene il testo visibile (WCAG 2.5.3)
              aria-label={cell?.label ?? monthLabel(value)}
              aria-current={current ? 'true' : undefined}
              onClick={() => {
                onSelect(value)
                dialogRef.current!.close()
              }}
              className={current ? currentCellClass : otherCellClass}
            >
              <span className="flex w-full items-start justify-between gap-1">
                {short}
                {cell?.bar?.alert && <WarningIcon data-alert className="shrink-0 text-error" />}
              </span>
              {cell?.noIncome && <span className="text-xs font-normal text-text-secondary">nessuna entrata</span>}
              {cell?.bar && <Bar bar={cell.bar} />}
            </button>
          )
        })}
      </div>
      {/* Eccezione alla regola "niente legenda": nelle celle non c'è posto per le etichette */}
      <div className="mb-6 text-sm text-text-secondary">
        <p>Nella barra, da sinistra a destra:</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {LEGEND.map(({ name, swatch }) => (
            <li key={name} className="flex items-center gap-1.5">
              <span data-swatch aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${swatch}`} />
              {name}
            </li>
          ))}
        </ul>
      </div>
      <button type="button" onClick={() => dialogRef.current!.close()} className={secondaryButtonClass}>
        Annulla
      </button>
    </dialog>
  )
}
