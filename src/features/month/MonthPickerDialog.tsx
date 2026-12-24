import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type RefObject, useEffect, useId, useRef, useState } from 'react'
import { primaryButtonClass, secondaryButtonClass } from '@/components/styles'
import { monthLabel } from '@/lib/dates'

interface Props {
  open: boolean
  month: string // YYYY-MM mostrato nella schermata
  onSelect: (month: string) => void
  onClose: () => void
  /** Elemento che riceve di nuovo il focus alla chiusura. */
  returnFocusRef: RefObject<HTMLElement | null>
}

// Nome breve dei mesi ("gen", "feb", …): alcune versioni di Intl aggiungono il punto finale
const shortMonth = new Intl.DateTimeFormat('it-IT', { month: 'short' })
const SHORT_MONTHS = Array.from({ length: 12 }, (_, i) => shortMonth.format(new Date(2026, i)).replace('.', ''))

const iconButton = 'flex size-11 items-center justify-center rounded-full border border-border'
// Le celle dei mesi hanno il raggio delle celle, non la pillola dei pulsanti
const currentCellClass = primaryButtonClass.replace('rounded-full', 'rounded-field')
const cellClass = secondaryButtonClass.replace('rounded-full', 'rounded-field')

/**
 * Dialog "Vai al mese": anno con le frecce e i 12 mesi in tre colonne. Il focus entra sul mese
 * mostrato, resta nel dialog (showModal) e torna su returnFocusRef alla chiusura, con o senza scelta.
 */
export default function MonthPickerDialog({ open, month, onSelect, onClose, returnFocusRef }: Props) {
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
      <div ref={gridRef} className="mb-6 grid grid-cols-3 gap-2">
        {SHORT_MONTHS.map((short, i) => {
          const value = `${year}-${String(i + 1).padStart(2, '0')}`
          const current = value === month
          return (
            <button
              key={value}
              type="button"
              // Nome completo con l'anno: contiene il testo visibile (WCAG 2.5.3)
              aria-label={monthLabel(value)}
              aria-current={current ? 'true' : undefined}
              onClick={() => {
                onSelect(value)
                dialogRef.current!.close()
              }}
              className={current ? currentCellClass : cellClass}
            >
              {short}
            </button>
          )
        })}
      </div>
      <button type="button" onClick={() => dialogRef.current!.close()} className={secondaryButtonClass}>
        Annulla
      </button>
    </dialog>
  )
}
