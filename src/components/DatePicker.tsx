import { Popover } from '@base-ui/react/popover'
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type Ref, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { it } from 'react-day-picker/locale'
import { inputClass } from '@/components/styles'
import { dateLabel, today } from '@/lib/dates'

interface Props {
  /** Attributi da Field: id per la label, aria-invalid e aria-describedby per l'errore. */
  control: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }
  value: string // YYYY-MM-DD
  onChange: (value: string) => void
  ref: Ref<HTMLButtonElement>
}

/** `YYYY-MM-DD` → Date locale a mezzanotte (new Date('YYYY-MM-DD') sarebbe UTC). */
function toDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Campo data con l'aspetto del select delle categorie: Popover di Base UI con il calendario di react-day-picker,
 * come il Date Picker di shadcn. Il campo chiuso è un solo pulsante, letto come etichetta e data.
 */
export default function DatePicker({ control, value, onChange, ref }: Props) {
  const [open, setOpen] = useState(false)
  // Il popup si apre qui, dentro <main>, e non in fondo a <body>: tutto il contenuto resta in un landmark
  const portalRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const valueId = `${control.id}-value`
  const selected = toDate(value)
  return (
    <>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          {...control}
          ref={ref}
          // Un button con <label for> prende il nome solo dall'etichetta: così TalkBack legge anche la data
          aria-labelledby={`${control.id}-label ${valueId}`}
          className={`${inputClass} flex items-center gap-2 text-left`}
        >
          <span id={valueId} className="min-w-0 flex-1">
            {dateLabel(value)}
          </span>
          <CalendarBlankIcon className="shrink-0" />
        </Popover.Trigger>
        <Popover.Portal container={portalRef}>
          <Popover.Positioner sideOffset={4} align="start" className="z-10">
            {/* All'apertura il focus va sul giorno scelto, come fa il select sulla voce scelta */}
            <Popover.Popup
              ref={popupRef}
              // Il calendario si chiama come il campo: "Data"
              aria-labelledby={`${control.id}-label`}
              initialFocus={() => popupRef.current?.querySelector<HTMLElement>('[aria-selected="true"] button') ?? true}
              className="max-h-(--available-height) max-w-(--available-width) overflow-auto rounded-field border border-border bg-dialog p-2 text-text shadow-lg"
            >
              <DayPicker
                mode="single"
                required
                locale={it}
                selected={selected}
                defaultMonth={selected}
                onSelect={(date) => {
                  onChange(today(date))
                  setOpen(false)
                }}
                components={{
                  Chevron: ({ orientation }) => (orientation === 'left' ? <CaretLeftIcon /> : <CaretRightIcon />),
                }}
                classNames={{
                  months: 'relative',
                  nav: 'absolute inset-x-0 top-0 flex justify-between',
                  button_previous: 'flex size-11 items-center justify-center rounded-full',
                  button_next: 'flex size-11 items-center justify-center rounded-full',
                  month_caption: 'flex h-11 items-center justify-center font-semibold',
                  month_grid: 'border-collapse',
                  weekdays: '',
                  weekday: 'size-11 text-sm font-normal text-text-secondary',
                  week: '',
                  day: 'p-0 text-center',
                  day_button: 'size-11 rounded-field',
                  today: 'font-bold',
                  selected: '[&>button]:bg-primary [&>button]:text-on-fill',
                  outside: 'text-text-secondary',
                  hidden: 'invisible',
                  focused: '',
                }}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {/* contents: nessun box, quindi nessuno spazio in più nel Field */}
      <div ref={portalRef} className="contents" />
    </>
  )
}
