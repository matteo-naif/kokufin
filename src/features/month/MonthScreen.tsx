import { Capacitor } from '@capacitor/core'
import { CaretRightIcon, GearIcon } from '@phosphor-icons/react'
import { type RefObject, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import CategoryIcon from '@/components/CategoryIcon'
import { secondaryButtonClass } from '@/components/styles'
import Tabs from '@/components/Tabs'
import { CATEGORY_NAME } from '@/config/categories'
import { db, DEFAULT_SETTINGS, getSettings, type Settings, type Transaction, transactionsInMonth } from '@/data/db'
import { loadSampleData } from '@/data/sampleData'
import CategoryBreakdown from '@/features/month/CategoryBreakdown'
import MonthBudget from '@/features/month/MonthBudget'
import MonthPickerDialog from '@/features/month/MonthPickerDialog'
import MonthToolbar from '@/features/month/MonthToolbar'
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
  onSampleLoaded: () => void // dati di esempio caricati dall'invito della demo web
  revision: number // cresce quando i movimenti cambiano mentre la vista è aperta ("Annulla" del toast, dati di esempio): i dati si rileggono
  tabRef: RefObject<HTMLButtonElement | null> // tab scelta, dove App riporta il focus
}

const iconButton = 'flex size-11 items-center justify-center rounded-full'

export default function MonthScreen({
  month,
  onMonthChange,
  tab,
  onTabChange,
  onOpen,
  onSettings,
  onAddIncome,
  onSampleLoaded,
  revision,
  tabRef,
}: Props) {
  const [data, setData] = useState<{ month: string; txs: Transaction[]; total: number; settings: Settings } | null>(null)
  const calendarRef = useRef<HTMLButtonElement>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const pinned = usePinned()

  useEffect(() => {
    let current = true // ignora risposte arrivate dopo un cambio di mese
    Promise.all([transactionsInMonth(month), db.transactions.count(), getSettings()]).then(([txs, total, settings]) => {
      if (current) setData({ month, txs, total, settings })
    })
    return () => {
      current = false
    }
  }, [month, revision])

  // Fino all'arrivo dei dati del mese mostrato, data contiene ancora il mese precedente
  const loaded = data?.month === month
  const txs = loaded ? data.txs : []
  const settings = data?.settings ?? DEFAULT_SETTINGS
  // Frecce e swipe si fermano al mese corrente: i mesi futuri si aprono da "Vai al mese"
  const swipe = useMonthSwipe((step) => onMonthChange(shiftMonth(month, step)), month < monthOf(today()))

  return (
    <>
      {/* Fondo della pagina alto quanto barra del mese e "+", così non coprono l'ultimo movimento
          (stessa misura di scroll-padding-bottom in index.css), più l'altezza di un toast con un'azione (--toast-space).
          Swipe su tutta la schermata: touch-pan-y lascia al browser solo lo scroll verticale;
          overflow-x-clip taglia il contenuto che esce di lato senza creare un contenitore di scroll (le tab restano sticky).
          min-h-dvh: con pochi movimenti main resta alto quanto lo schermo, così lo swipe funziona anche in basso */}
      <main
        {...swipe.handlers}
        className="mx-auto flex min-h-dvh max-w-md touch-pan-y flex-col gap-6 overflow-x-clip p-4 pb-[calc(6rem+var(--toast-space,0px)+env(safe-area-inset-bottom))]"
      >
        <header className="flex items-start justify-between gap-4">
          {/* aria-live sul titolo: lo screen reader annuncia una volta il nuovo mese, da qualunque controllo arrivi */}
          <h1 aria-live="polite" className="flex min-h-11 min-w-0 items-center text-2xl font-bold">
            {monthLabel(month)}
          </h1>
          <button
            type="button"
            aria-label="Apri le impostazioni"
            onClick={onSettings}
            className={`${iconButton} shrink-0 border border-border`}
          >
            <GearIcon />
          </button>
        </header>
        {/* Nome del mese fisso in alto dopo HEADER_PIN_SCROLL px di scroll, sopra le tab.
            fixed: non occupa spazio, quindi la pagina non salta quando compare.
            aria-hidden: lo screen reader ha già letto il titolo h1 */}
        {pinned && (
          <div
            aria-hidden="true"
            data-pinned-month
            className="fixed inset-x-0 top-0 z-10 mx-auto flex h-[2.25rem] max-w-md items-center bg-bg px-4 font-heading font-bold"
          >
            {monthLabel(month)}
          </div>
        )}

        {/* Riepilogo sempre visibile: risponde alla domanda principale, qualunque tab sia scelto */}
        <div style={swipe.style} className="flex flex-col gap-6">
          {/* Solo nella demo web e senza movimenti in nessun mese: chi apre il link vede subito cosa fa l'app */}
          {loaded && data.total === 0 && !Capacitor.isNativePlatform() && <DemoInvite onLoaded={onSampleLoaded} />}
          {loaded && (
            <MonthBudget txs={txs} pct={settings.idealPct} closed={isMonthClosed(month)} onAddIncome={onAddIncome} />
          )}

          {/* Due letture dello stesso dettaglio: in ordine di tempo o per categoria */}
          <Tabs
            label="Vista del mese"
            stickyTop="2.25rem" // sotto la riga fissa con il nome del mese
            selectedRef={tabRef}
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
                                  <CategoryIcon id={t.categoryId} size={36} />
                                  {/* La descrizione se c'è, al massimo due righe, con sotto la categoria in piccolo;
                                      senza descrizione solo la categoria. `||` e non `??`: anche una descrizione vuota
                                      (da un backup scritto a mano) ripiega sulla categoria. Descrizione intera nella modifica.
                                      min-w-0: senza, una parola lunga allarga la riga oltre lo schermo */}
                                  <span className="min-w-0 flex-1">
                                    {t.note ? (
                                      <>
                                        <span className="line-clamp-2 wrap-break-word">{t.note}</span>
                                        {/* Lo spazio separa descrizione e categoria nel nome letto dallo screen reader */}{' '}
                                        <span className="block text-sm wrap-break-word text-text-tertiary">
                                          {CATEGORY_NAME.get(t.categoryId)}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="line-clamp-2 wrap-break-word">{CATEGORY_NAME.get(t.categoryId)}</span>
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

        <MonthToolbar
          month={month}
          onMonthChange={onMonthChange}
          onPick={() => setPickerOpen(true)}
          onAdd={() => {
            // Prima del caricamento delle impostazioni non si sa se i suoni sono attivi: nessun suono
            if (data?.settings.soundsEnabled) playSound('add')
            onOpen()
          }}
          calendarRef={calendarRef}
        />
      </main>
      {/* Fuori da main: gli eventi React risalgono l'albero dei componenti, e un trascinamento
          nel dialog arriverebbe agli handler dello swipe */}
      <MonthPickerDialog
        open={pickerOpen}
        month={month}
        pct={settings.idealPct}
        onSelect={onMonthChange}
        onClose={() => setPickerOpen(false)}
        returnFocusRef={calendarRef}
      />
    </>
  )
}

/** Invito della demo web: avviso sui dati e caricamento dei dati di esempio, senza conferma perché non c'è nulla da sostituire. */
function DemoInvite({ onLoaded }: { onLoaded: () => void }) {
  // Tocco in corso: senza, un doppio tocco caricherebbe i dati due volte.
  // Dopo il caricamento resta vero: l'invito sparisce appena i dati si rileggono
  const pending = useRef(false)

  async function load() {
    if (pending.current) return
    pending.current = true
    try {
      await loadSampleData()
    } catch {
      pending.current = false
      toast.error('Caricamento non riuscito. Riprova.')
      return
    }
    toast.success('Dati di esempio caricati')
    onLoaded()
  }

  return (
    <div className="flex flex-col items-start gap-3 rounded-field bg-surface p-4">
      <p>Demo: i dati restano in questo browser e possono andare persi.</p>
      <button type="button" onClick={load} className={`${secondaryButtonClass} bg-bg`}>
        Carica dati di esempio
      </button>
    </div>
  )
}

/** Scroll oltre il quale il nome del mese resta fisso in alto. */
const HEADER_PIN_SCROLL = 48

/** true quando la pagina è scorsa oltre HEADER_PIN_SCROLL. */
function usePinned(): boolean {
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const onScroll = () => setPinned(window.scrollY > HEADER_PIN_SCROLL)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return pinned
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
