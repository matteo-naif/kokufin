import {
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  GearIcon,
  PlusIcon,
  WarningIcon,
} from '@phosphor-icons/react'
import { createElement, useEffect, useRef, useState } from 'react'
import Tabs from '@/components/Tabs'
import { BUCKETS, CATEGORY_ICON, CATEGORY_NAME } from '@/config/categories'
import { DEFAULT_SETTINGS, getSettings, type Settings, type Transaction, transactionsInMonth } from '@/data/db'
import CategoryBreakdown from '@/features/month/CategoryBreakdown'
import MonthPickerDialog from '@/features/month/MonthPickerDialog'
import { idealCents, monthTotals, newestFirst } from '@/features/month/summary'
import { useMonthSwipe } from '@/features/month/useMonthSwipe'
import { monthLabel, monthOf, shiftMonth, today } from '@/lib/dates'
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
}

const iconButton = 'flex size-11 items-center justify-center rounded'

export default function MonthScreen({ month, onMonthChange, tab, onTabChange, onOpen, onSettings }: Props) {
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
  const totals = monthTotals(txs)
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
                className="flex min-h-11 items-center gap-2 rounded text-left"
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
                  className="min-h-11 rounded border border-border px-4 font-semibold"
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

        {/* Barre sempre visibili: rispondono alla domanda principale, qualunque tab sia scelto */}
        <div style={swipe.style} className="flex flex-col gap-6">
          {loaded && totals.income === 0 && (
            <p className="text-text-secondary">Aggiungi le entrate del mese per vedere quanto puoi spendere.</p>
          )}

          {/* Senza entrate la scala è nulla: niente barre */}
          {loaded && totals.income > 0 && (
            <>
              {/* Entrate: il 100% delle barre. Stile dei titoli dei bucket, non un titolo grande */}
              <p className="flex flex-wrap justify-between gap-x-4">
                <span className="font-semibold">Entrate</span>
                <span className="whitespace-nowrap font-semibold text-text-secondary">{formatCents(totals.income)}</span>
              </p>
              <ul aria-label="Ripartizione delle entrate" className="flex flex-col gap-6">
                {BUCKETS.map((b) => {
                  const amount = totals.buckets[b.id] // Risparmi: entrate − spese, può essere negativo
                  // Scala unica per i tre bucket: 100% = entrate del mese
                  const share = Math.min(Math.max(amount / totals.income, 0), 1)
                  return (
                    <li key={b.id} className="flex flex-col gap-2">
                      {/* Importo accanto al nome, come il totale accanto al titolo in Categorie */}
                      <div className="flex flex-wrap justify-between gap-x-4">
                        <span className="font-semibold">{b.name}</span>
                        <span className="whitespace-nowrap font-semibold text-text-secondary">{formatCents(amount)}</span>
                      </div>
                      {/* Barra decorativa: importi e sforamento sono scritti in testo */}
                      <div aria-hidden="true" className="relative h-3 rounded bg-separator">
                        <div className="h-full rounded bg-primary" style={{ width: `${share * 100}%` }} />
                        {/* Tacca dell'ideale: più alta della barra, si vede anche sopra il riempimento */}
                        <div
                          className="absolute -top-1 -bottom-1 w-0.5 -translate-x-1/2 bg-text"
                          style={{ left: `${settings.idealPct[b.id]}%` }}
                        />
                      </div>
                      {b.id !== 'savings' && (
                        <IdealLine
                          spent={amount}
                          ideal={idealCents(settings.idealPct[b.id], totals.income)}
                          moneyLeft={totals.buckets.savings}
                        />
                      )}
                    </li>
                  )
                })}
              </ul>
            </>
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
                                  <CategoryIcon id={t.categoryId} />
                                  {/* min-w-0: senza, una parola lunga nella descrizione allarga la riga oltre lo schermo */}
                                  <span className="flex min-w-0 flex-1 flex-col">
                                    <span>{CATEGORY_NAME.get(t.categoryId)}</span>
                                    {/* Descrizione intera nella modifica: qui serve solo a riconoscere il movimento */}
                                    {t.note && (
                                      <span className="line-clamp-2 text-sm wrap-break-word text-text-secondary">{t.note}</span>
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
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex h-14 min-w-14 items-center justify-center rounded bg-primary px-4 font-semibold text-white shadow-lg"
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

/**
 * Cosa si può ancora fare nel bucket. Le entrate sono una sola: il residuo è il minore tra
 * il budget del bucket e i soldi rimasti nel mese (moneyLeft = entrate − tutte le spese).
 */
function IdealLine({ spent, ideal, moneyLeft }: { spent: number; ideal: number; moneyLeft: number }) {
  if (spent > ideal) {
    // Lo sforamento è l'unico avviso: testo più icona, mai solo colore
    return (
      <p className="flex items-center gap-1">
        <WarningIcon />
        Hai speso {formatCents(spent - ideal)} in più
      </p>
    )
  }
  if (spent === ideal) return <p>Hai raggiunto il limite</p>
  if (moneyLeft <= 0) return <p>Le entrate del mese sono finite</p>
  return <p>Puoi spendere ancora {formatCents(Math.min(ideal - spent, moneyLeft))}</p>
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

/** Leading icon di Material: icona della categoria, decorativa (aria-hidden da IconProvider). */
function CategoryIcon({ id }: { id: string }) {
  return createElement(CATEGORY_ICON.get(id)!, { className: 'shrink-0' })
}
