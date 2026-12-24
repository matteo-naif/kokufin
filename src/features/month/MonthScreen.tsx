import {
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  GearIcon,
  PlusIcon,
} from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import CategoryIcon from '@/components/CategoryIcon'
import Tabs from '@/components/Tabs'
import { CATEGORY_NAME } from '@/config/categories'
import { DEFAULT_SETTINGS, getSettings, type Settings, type Transaction, transactionsInMonth } from '@/data/db'
import CategoryBreakdown from '@/features/month/CategoryBreakdown'
import MonthBudget from '@/features/month/MonthBudget'
import MonthPickerDialog from '@/features/month/MonthPickerDialog'
import { newestFirst } from '@/features/month/summary'
import { useMonthSwipe } from '@/features/month/useMonthSwipe'
import { isMonthClosed, monthLabel, monthOf, shiftMonth, today } from '@/lib/dates'
import { formatCents } from '@/lib/money'
import { playSound } from '@/lib/sound'

export type MonthTab = 'transactions' | 'categories'

interface Props {
  month: string // YYYY-MM
  onMonthChange: (month: string) => void
  tab: MonthTab
  onTabChange: (tab: MonthTab) => void
  onOpen: (tx?: Transaction) => void // senza argomento = nuovo movimento
  onSettings: () => void
  onAddIncome: () => void // dal riepilogo di un mese senza entrate
}

const iconButton = 'flex size-11 items-center justify-center rounded-full'

export default function MonthScreen({ month, onMonthChange, tab, onTabChange, onOpen, onSettings, onAddIncome }: Props) {
  const [data, setData] = useState<{ month: string; txs: Transaction[]; settings: Settings } | null>(null)
  const titleRef = useRef<HTMLButtonElement>(null)
  const prevRef = useRef<HTMLButtonElement>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const currentMonth = monthOf(today())

  useEffect(() => {
    let current = true // ignora risposte arrivate dopo un cambio di mese
    Promise.all([transactionsInMonth(month), getSettings()]).then(([txs, settings]) => {
      if (current) setData({ month, txs, settings })
    })
    return () => {
      current = false
    }
  }, [month])

  // Fino all'arrivo dei dati del mese mostrato, data contiene ancora il mese precedente
  const loaded = data?.month === month
  const txs = loaded ? data.txs : []
  const settings = data?.settings ?? DEFAULT_SETTINGS
  const swipe = useMonthSwipe((step) => onMonthChange(shiftMonth(month, step)))

  return (
    <>
      {/* pb-24: spazio sotto l'ultimo movimento, così il FAB non copre l'importo.
          Swipe su tutta la schermata: touch-pan-y lascia al browser solo lo scroll verticale;
          overflow-x-clip taglia il contenuto che esce di lato senza creare un contenitore di scroll (le tab restano sticky).
          min-h-dvh: con pochi movimenti main resta alto quanto lo schermo, così lo swipe funziona anche in basso */}
      <main {...swipe.handlers} className="mx-auto flex min-h-dvh max-w-md touch-pan-y flex-col gap-6 overflow-x-clip p-4 pb-24">
        {/* Controlli del mese tutti nel nav, prima delle impostazioni: chi legge in sequenza li trova in gruppo.
            L'ingranaggio sta in una colonna a parte a destra, così l'ordine visivo resta quello del DOM */}
        <header className="flex items-start justify-between gap-4">
          <nav aria-label="Mese" className="flex min-w-0 flex-col gap-2">
            <h1 className="text-2xl font-bold">
              {/* Titolo come pulsante: apre "Vai al mese". Il nome comincia con il testo visibile (WCAG 2.5.3) */}
              <button
                ref={titleRef}
                type="button"
                aria-label={`${monthLabel(month)}, scegli il mese`}
                aria-haspopup="dialog"
                onClick={() => setPickerOpen(true)}
                className="flex min-h-11 items-center gap-2 rounded-full text-left"
              >
                {/* aria-live solo sul mese: chi usa lo screen reader sente il nuovo mese, senza "scegli il mese" */}
                <span aria-live="polite">{monthLabel(month)}</span>
                <CaretDownIcon className="shrink-0" />
              </button>
            </h1>
            {/* flex-wrap: "Mese corrente" va a capo invece di stringere le frecce sotto i 44 px */}
            <div className="flex flex-wrap gap-2">
              <button
                ref={prevRef}
                type="button"
                // Nome con il verbo e il mese di arrivo: dice cosa fa il pulsante, non solo dove punta
                aria-label={goTo(shiftMonth(month, -1))}
                onClick={() => onMonthChange(shiftMonth(month, -1))}
                className={`${iconButton} border border-border`}
              >
                <CaretLeftIcon />
              </button>
              <button
                type="button"
                aria-label={goTo(shiftMonth(month, 1))}
                onClick={() => onMonthChange(shiftMonth(month, 1))}
                className={`${iconButton} border border-border`}
              >
                <CaretRightIcon />
              </button>
              {month !== currentMonth && (
                <button
                  type="button"
                  onClick={() => {
                    onMonthChange(currentMonth)
                    prevRef.current!.focus() // il pulsante sparisce: il focus non va perso
                  }}
                  className="min-h-11 rounded-full border border-border px-4 font-semibold"
                >
                  {/* Testo corto, senza verbo: accanto alle frecce sta su una riga. Nome visibile e accessibile coincidono */}
                  Mese corrente
                </button>
              )}
            </div>
          </nav>
          <button
            type="button"
            aria-label="Apri le impostazioni"
            onClick={onSettings}
            className={`${iconButton} shrink-0 border border-border`}
          >
            <GearIcon />
          </button>
        </header>

        {/* Riepilogo sempre visibile: risponde alla domanda principale, qualunque tab sia scelto */}
        <div style={swipe.style} className="flex flex-col gap-6">
          {loaded && (
            <MonthBudget txs={txs} pct={settings.idealPct} closed={isMonthClosed(month)} onAddIncome={onAddIncome} />
          )}

          {/* Due letture dello stesso dettaglio: in ordine di tempo o per categoria */}
          <Tabs
            label="Vista del mese"
            selected={tab}
            onSelect={(id) => onTabChange(id as MonthTab)}
            tabs={[
              {
                id: 'transactions',
                label: 'Movimenti',
                panel:
                  loaded && txs.length === 0 ? (
                    <p className="text-text-secondary">Nessun movimento in questo mese.</p>
                  ) : (
                    // Raggruppati per giorno: il mese è già nel titolo, la data si scrive una volta per giorno
                    <ul aria-label="Movimenti" className="flex flex-col gap-4">
                      {byDay(newestFirst(txs)).map(([date, dayTxs]) => (
                        <li key={date} className="flex flex-col">
                          <h2 id={`day-${date}`} className="text-sm font-bold text-text-secondary">
                            {dayLabel(date)}
                          </h2>
                          <ul aria-labelledby={`day-${date}`} className="flex flex-col divide-y divide-separator">
                            {dayTxs.map((t) => (
                              <li key={t.id}>
                                <button
                                  type="button"
                                  onClick={() => onOpen(t)}
                                  className="flex min-h-11 w-full items-center gap-4 py-2 text-left"
                                >
                                  {/* Leading icon di Material */}
                                  <CategoryIcon id={t.categoryId} />
                                  {/* Una sola colonna: la descrizione se c'è, altrimenti la categoria. `||` e non `??`:
                                      anche una descrizione vuota (da un backup scritto a mano) ripiega sulla categoria.
                                      Descrizione intera nella modifica. min-w-0: senza, una parola lunga allarga la riga oltre lo schermo */}
                                  <span className="line-clamp-2 min-w-0 flex-1 wrap-break-word">
                                    {t.note ? (
                                      <>
                                        {/* La categoria resta per lo screen reader, prima della descrizione: niente aria-label
                                            sul button, che ripeterebbe a mano il testo visibile (WCAG 2.5.3) */}
                                        <span className="sr-only">{CATEGORY_NAME.get(t.categoryId)}</span> {t.note}
                                      </>
                                    ) : (
                                      CATEGORY_NAME.get(t.categoryId)
                                    )}
                                  </span>
                                  {/* Entrate in verde, uscite neutre: nessun allarme; il segno porta il significato */}
                                  <span
                                    className={`whitespace-nowrap font-semibold ${t.kind === 'income' ? 'text-success' : ''}`}
                                  >
                                    {t.kind === 'income' ? '+' : '−'}
                                    {formatCents(t.amountCents)}
                                  </span>
                                  {/* Trailing icon di Material: dice che la riga si apre. aria-hidden da IconProvider */}
                                  <CaretRightIcon className="shrink-0" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  ),
              },
              { id: 'categories', label: 'Categorie', panel: <CategoryBreakdown txs={txs} month={month} /> },
            ]}
          />
        </div>

        <AddFab
          onClick={() => {
            // Prima del caricamento delle impostazioni non si sa se i suoni sono attivi: nessun suono
            if (data?.settings.soundsEnabled) playSound('add')
            onOpen()
          }}
        />
      </main>
      {/* Fuori da main: gli eventi React risalgono l'albero dei componenti, e un trascinamento
          nel dialog arriverebbe agli handler dello swipe */}
      <MonthPickerDialog
        open={pickerOpen}
        month={month}
        onSelect={onMonthChange}
        onClose={() => setPickerOpen(false)}
        returnFocusRef={titleRef}
      />
    </>
  )
}

/** Oltre questa distanza dall'inizio della pagina lo scroll verso il basso stringe il FAB. */
const FAB_COLLAPSE_SCROLL = 100

/**
 * FAB esteso di Material 3 (spec navigation): si stringe al solo "+" scorrendo verso il basso
 * oltre FAB_COLLAPSE_SCROLL e torna esteso scorrendo verso l'alto. Non si nasconde mai.
 */
function AddFab({ onClick }: { onClick: () => void }) {
  const [extended, setExtended] = useState(true)

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setExtended(y <= FAB_COLLAPSE_SCROLL || y < lastY)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      // Nome fisso: da stretto l'etichetta non si vede, ma il pulsante resta lo stesso
      aria-label="Aggiungi movimento"
      onClick={onClick}
      // z-20: sopra la riga delle tab (sticky, z-10), che a inizio pagina può passare dietro il FAB
      className="fixed right-4 z-20 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex h-14 min-w-14 items-center justify-center rounded-fab bg-primary px-4 font-semibold text-on-fill shadow-lg"
    >
      <PlusIcon />
      <span
        data-testid="fab-label"
        className={`overflow-hidden whitespace-nowrap transition-all duration-200 motion-reduce:transition-none ${
          extended ? 'ml-3 max-w-32 opacity-100' : 'ml-0 max-w-0 opacity-0'
        }`}
      >
        Aggiungi
      </span>
    </button>
  )
}

/** Nome dei pulsanti freccia: "2026-10" → "Vai a ottobre 2026". */
function goTo(month: string): string {
  return `Vai a ${monthLabel(month).toLowerCase()}`
}

/** Movimenti già ordinati → gruppi consecutivi con la stessa data, nello stesso ordine. */
function byDay(txs: Transaction[]): [string, Transaction[]][] {
  const groups: [string, Transaction[]][] = []
  for (const t of txs) {
    const last = groups.at(-1)
    if (last?.[0] === t.date) last[1].push(t)
    else groups.push([t.date, [t]])
  }
  return groups
}

/** "2026-11-03" → "Martedì 3". */
function dayLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const label = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric' }).format(new Date(y, m - 1, d))
  return label[0].toUpperCase() + label.slice(1)
}
