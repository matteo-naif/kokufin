import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, PlusIcon } from '@phosphor-icons/react'
import { type RefObject, useRef } from 'react'
import { monthLabel, monthOf, shiftMonth, today } from '@/lib/dates'

interface Props {
  month: string // YYYY-MM
  onMonthChange: (month: string) => void
  onPick: () => void // apre "Vai al mese"
  onAdd: () => void // nuovo movimento
  calendarRef: RefObject<HTMLButtonElement | null> // focus di ritorno alla chiusura di "Vai al mese"
}

// Misure in px e non in rem (floating toolbar di Material 3): con il carattere al 200%
// la barra non deve coprire metà schermo. Solo il testo "Dic" segue il carattere.
const toolButton = 'flex size-[48px] shrink-0 items-center justify-center rounded-full'
const ICON_SIZE = 24

/**
 * Barra del mese in basso (spec navigation, "Barra del mese"): a sinistra la floating toolbar con mese
 * precedente, "Vai al mese", mese successivo e, fuori dal mese corrente, il ritorno al mese corrente;
 * a destra il "+". Frecce ferme al mese corrente: i mesi futuri si aprono dal calendario.
 */
export default function MonthToolbar({ month, onMonthChange, onPick, onAdd, calendarRef }: Props) {
  const prevRef = useRef<HTMLButtonElement>(null)
  const currentMonth = monthOf(today())
  // Confronto tra stringhe YYYY-MM: l'ordine alfabetico è quello del tempo
  const atEnd = month >= currentMonth
  const short = monthLabel(currentMonth).slice(0, 3)

  return (
    // pointer-events-none: la fascia tra barra e "+" lascia passare i tocchi all'elenco
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center justify-between gap-[8px] px-[16px]">
      <nav
        aria-label="Mese"
        className="pointer-events-auto flex h-[64px] items-center gap-[4px] rounded-full bg-toolbar p-[8px] shadow-md"
      >
        <button
          ref={prevRef}
          type="button"
          // Nome con il verbo e il mese di arrivo: dice cosa fa il pulsante, non solo dove punta
          aria-label={goTo(shiftMonth(month, -1))}
          onClick={() => onMonthChange(shiftMonth(month, -1))}
          className={toolButton}
        >
          <CaretLeftIcon size={ICON_SIZE} />
        </button>
        <button
          ref={calendarRef}
          type="button"
          // Il nome comincia con il mese mostrato, il titolo della schermata
          aria-label={`${monthLabel(month)}, scegli il mese`}
          aria-haspopup="dialog"
          onClick={onPick}
          className={toolButton}
        >
          <CalendarBlankIcon size={ICON_SIZE} />
        </button>
        <button
          type="button"
          aria-label={goTo(shiftMonth(month, 1))}
          // aria-disabled e non disabled: un pulsante disabilitato mentre ha il focus lo perde.
          // Testo al 38% come gli altri controlli disattivati
          aria-disabled={atEnd || undefined}
          onClick={() => {
            if (!atEnd) onMonthChange(shiftMonth(month, 1))
          }}
          className={`${toolButton} aria-disabled:text-text/38`}
        >
          <CaretRightIcon size={ICON_SIZE} />
        </button>
        {month !== currentMonth && (
          <button
            type="button"
            // Il nome comincia con il testo visibile (WCAG 2.5.3)
            aria-label={`${short}, torna a ${monthLabel(currentMonth).toLowerCase()}`}
            onClick={() => {
              onMonthChange(currentMonth)
              prevRef.current!.focus() // il pulsante sparisce: il focus passa alla freccia, che c'è sempre
            }}
            className="h-[48px] min-w-[48px] shrink-0 rounded-full bg-tone px-[12px] font-semibold text-primary"
          >
            {short}
          </button>
        )}
      </nav>
      <button
        type="button"
        aria-label="Aggiungi movimento"
        onClick={onAdd}
        className="pointer-events-auto flex size-[56px] shrink-0 items-center justify-center rounded-fab bg-primary text-on-fill shadow-lg"
      >
        <PlusIcon size={ICON_SIZE} />
      </button>
    </div>
  )
}

/** Nome dei pulsanti freccia: "2026-10" → "Vai a ottobre 2026". */
function goTo(month: string): string {
  return `Vai a ${monthLabel(month).toLowerCase()}`
}
