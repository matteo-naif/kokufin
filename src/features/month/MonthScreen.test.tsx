// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { Capacitor } from '@capacitor/core'
import { BriefcaseIcon, ForkKnifeIcon } from '@phosphor-icons/react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import { db, type Transaction } from '@/data/db'
import MonthScreen, { type MonthTab } from '@/features/month/MonthScreen'
import { axeViolations } from '@/lib/axe'
import { playSound } from '@/lib/sound'

// jsdom non riproduce audio: si controlla solo quale suono parte
vi.mock('@/lib/sound', () => ({ playSound: vi.fn() }))

beforeAll(() => {
  // Solo Date: timer veri per Dexie e user-event
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 25))
})
afterAll(() => vi.useRealTimers())


// jsdom non ha matchMedia: di default nessuna riduzione delle animazioni
let reducedMotion = false
beforeEach(() => {
  reducedMotion = false
  window.matchMedia = ((query: string) => ({ matches: reducedMotion && query.includes('reduce') })) as typeof window.matchMedia
})

beforeEach(async () => {
  await db.transactions.clear()
  await db.settings.clear()
  vi.mocked(playSound).mockClear()
})
afterEach(cleanup)

function add(date: string, amountCents: number, categoryId: string, kind: Transaction['kind'] = 'expense') {
  return db.transactions.add({ date, amountCents, kind, categoryId })
}

// Il mese selezionato vive nel genitore, come in App
function Harness({
  onOpen = () => {},
  onAddIncome = () => {},
  initial = '2026-11',
}: {
  onOpen?: (tx?: Transaction) => void
  onAddIncome?: () => void
  initial?: string
}) {
  const [month, setMonth] = useState(initial)
  const [tab, setTab] = useState<MonthTab>('transactions')
  return (
    <MonthScreen
      month={month}
      onMonthChange={setMonth}
      tab={tab}
      onTabChange={setTab}
      onOpen={onOpen}
      onSettings={() => {}}
      onAddIncome={onAddIncome}
      onSampleLoaded={() => {}}
      revision={0}
      tabRef={{ current: null }}
    />
  )
}

// Mese corrente: novembre 2026; initial è il mese mostrato all'apertura
async function setup(onOpen?: (tx?: Transaction) => void, onAddIncome?: () => void, initial?: string) {
  render(<Harness onOpen={onOpen} onAddIncome={onAddIncome} initial={initial} />, { wrapper: IconProvider })
  // Dati caricati: compaiono le righe dei bucket, anche senza entrate
  await vi.waitFor(() =>
    expect(screen.queryByRole('list', { name: 'Bucket del mese' })).toBeTruthy(),
  )
  return userEvent.setup()
}

/** Riga di un bucket, cercata dalla frase letta dallo screen reader. */
function zone(name: string) {
  // Il Risparmio è un riquadro fuori dall'elenco dei bucket
  if (name === 'Risparmio') return document.querySelector<HTMLElement>('[data-savings]')!
  const list = screen.getByRole('list', { name: 'Bucket del mese' })
  return within(list).getAllByRole('listitem').find((li) => li.querySelector('.sr-only')!.textContent!.startsWith(name))!
}

/** Gesto con il dito sulla schermata, da (x, y) a (x + dx, y + dy). Larghezza della schermata: 400 px. */
function drag(dx: number, dy = 0, pointerType = 'touch') {
  const main = screen.getByRole('main')
  Object.defineProperty(main, 'offsetWidth', { value: 400, configurable: true })
  const at = (x: number, y: number) => ({ pointerId: 1, pointerType, clientX: x, clientY: y })
  fireEvent.pointerDown(main, at(200, 300))
  fireEvent.pointerMove(main, at(200 + dx / 2, 300 + dy / 2))
  fireEvent.pointerMove(main, at(200 + dx, 300 + dy))
  fireEvent.pointerUp(main, at(200 + dx, 300 + dy))
}

const title = () => screen.getByRole('heading', { level: 1 }).textContent
const calendar = () => screen.getByRole('button', { name: /, scegli il mese$/ })
// Frecce del mese: il nome cambia con il mese di arrivo
const prev = () => screen.getAllByRole('button', { name: /^Vai a / })[0]
const next = () => screen.getAllByRole('button', { name: /^Vai a / })[1]

/** Cambio di mese con il dialog "Vai al mese": calendario, frecce dell'anno fino all'anno giusto, mese. */
async function pick(user: ReturnType<typeof userEvent.setup>, label: string) {
  await user.click(calendar())
  const dialog = await screen.findByRole('dialog', { name: 'Vai al mese' })
  const target = Number(label.slice(-4))
  for (;;) {
    const year = Number(within(dialog).getByText(/^\d{4}$/, { selector: 'p:not([aria-live])' }).textContent)
    if (year === target) break
    await user.click(within(dialog).getByRole('button', { name: `Mostra il ${year < target ? year + 1 : year - 1}` }))
  }
  await user.click(within(dialog).getByRole('button', { name: new RegExp(`^${label}\\b`) }))
}

// Spec monthly-overview, requisito "Invito della demo web". Il caricamento è in App.test.tsx
describe('invito della demo web', () => {
  const WARNING = 'Demo: i dati restano in questo browser e possono andare persi.'
  const button = () => screen.queryByRole('button', { name: 'Carica dati di esempio' })

  it('compare nel web senza movimenti', async () => {
    await setup()
    expect(screen.getByText(WARNING)).toBeTruthy()
    expect(button()).toBeTruthy()
    expect(await axeViolations()).toEqual([])
  })

  it('non compare in un mese vuoto se ci sono movimenti in altri mesi', async () => {
    await add('2026-10-10', 1000, 'groceries')
    await setup()
    expect(screen.getByText('Nessun movimento in questo mese.')).toBeTruthy()
    expect(screen.queryByText(WARNING)).toBeNull()
    expect(button()).toBeNull()
  })

  it("non compare nell'app Android", async () => {
    const native = vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    await setup()
    expect(screen.queryByText(WARNING)).toBeNull()
    expect(button()).toBeNull()
    native.mockRestore()
  })
})

describe('MonthScreen', () => {
  it('nessuna violazione axe nelle due tab, anche con sforamento e nota', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await add('2026-11-10', 40000, 'groceries')
    await db.transactions.add({ date: '2026-11-12', amountCents: 2300, kind: 'expense', categoryId: 'restaurants', note: 'Pizza' })
    const user = await setup()
    expect(await axeViolations()).toEqual([])
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))
    expect(await axeViolations()).toEqual([])
  })

  // Spec accessibility, scenario "Tastiera e ordine del focus"
  it('con il Tab il focus segue l\'ordine visivo: impostazioni, tab, movimenti, barra del mese, "+"', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    const user = await setup()
    await screen.findByRole('list', { name: 'Movimenti' })
    const order = []
    for (let i = 0; i < 7; i++) {
      await user.tab()
      const el = document.activeElement!
      order.push(el.getAttribute('aria-label') ?? el.textContent)
    }
    expect(order).toEqual(['Apri le impostazioni', 'Movimenti', expect.stringMatching(/^Stipendio\+1\.000,00/), 'Vai a ottobre 2026', 'Novembre 2026, scegli il mese', 'Vai a dicembre 2026', 'Aggiungi movimento'])
  })

  it('nessuna violazione axe senza entrate e senza movimenti', async () => {
    await setup()
    expect(await axeViolations()).toEqual([])
  })

  it('ha un solo h1 con il mese, e le regioni main e nav', async () => {
    await setup()
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Novembre 2026'])
    expect(screen.getByRole('main')).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Mese' })).toBeTruthy()
  })

  it('il dialog cambia mese senza limiti sul passato e la schermata mostra i dati del mese scelto', async () => {
    await add('2026-10-10', 300000, 'salary', 'income')
    await add('2026-11-10', 100000, 'salary', 'income')
    const user = await setup()
    await vi.waitFor(() => expect(zone('Risparmio').textContent).toContain('1.000,00'))

    await pick(user, 'Ottobre 2026')
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2026'))
    await vi.waitFor(() => expect(zone('Risparmio').textContent).toContain('3.000,00'))

    await pick(user, 'Ottobre 2024')
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2024'))
  })

  it('le frecce cambiano mese senza limiti sul passato e mostrano i dati del mese scelto', async () => {
    await add('2026-10-10', 300000, 'salary', 'income')
    await add('2026-11-10', 100000, 'salary', 'income')
    const user = await setup()
    await vi.waitFor(() => expect(zone('Risparmio').textContent).toContain('1.000,00'))

    await user.click(prev())
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2026'))
    await vi.waitFor(() => expect(zone('Risparmio').textContent).toContain('3.000,00'))

    for (let i = 0; i < 24; i++) await user.click(prev())
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2024'))

    await user.click(next())
    await vi.waitFor(() => expect(title()).toBe('Novembre 2024'))
  })

  // Spec accessibility, scenario "Nomi dei controlli"
  it('le frecce hanno un nome con il verbo e il mese di arrivo, anche tra anni', async () => {
    const user = await setup()
    expect([prev(), next()].map((b) => b.getAttribute('aria-label'))).toEqual(['Vai a ottobre 2026', 'Vai a dicembre 2026'])
    await pick(user, 'Gennaio 2026')
    expect([prev(), next()].map((b) => b.getAttribute('aria-label'))).toEqual(['Vai a dicembre 2025', 'Vai a febbraio 2026'])
  })

  // Spec monthly-overview, scenario "Ritorno al mese corrente"
  it('"Nov" compare solo fuori dal mese corrente e riporta a oggi', async () => {
    const user = await setup()
    const back = () => screen.queryByRole('button', { name: 'Nov, torna a novembre 2026' })
    expect(back()).toBeNull()

    await pick(user, 'Settembre 2026')
    await user.click(back()!)

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Novembre 2026')
    expect(back()).toBeNull()
    // il pulsante sparisce: il focus non va perso
    expect(document.activeElement).toBe(prev())
  })

  // Spec monthly-overview, requisito "Quanto resta"
  it('mostra il riepilogo sopra le tab, fuori dai pannelli, senza griglia di caselle', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await add('2026-11-02', 25000, 'housing')
    await setup()
    const rows = await screen.findByRole('list', { name: 'Bucket del mese' })
    expect(rows.closest('[role="tabpanel"]')).toBeNull()
    expect(rows.compareDocumentPosition(screen.getByRole('tablist')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(document.querySelector('[data-square]')).toBeNull()
    expect(zone('Necessità').querySelector('.sr-only')!.textContent).toBe('Necessità, 250,00\u00a0€ da spendere, spesi 250,00\u00a0€ su 500,00\u00a0€')
  })

  it('usa le percentuali salvate nelle impostazioni per le tacche', async () => {
    await db.settings.put({ id: 'default', idealPct: { essentials: 30, pleasure: 20, savings: 50 }, soundsEnabled: true })
    await add('2026-11-01', 100000, 'salary', 'income')
    await setup()
    const ticks = ['Necessità', 'Desideri'].map((n) => zone(n).querySelector<HTMLElement>('[data-tick]')!.style.left)
    expect(ticks).toEqual(['30%', '20%'])
  })

  // Spec monthly-overview, requisito "Mese chiuso": cambia solo la didascalia del resto
  it('il mese chiuso dice "non spesi", il mese aperto "da spendere"', async () => {
    await add('2026-10-01', 200000, 'salary', 'income')
    await add('2026-10-02', 90000, 'housing')
    await add('2026-10-03', 50000, 'restaurants')
    await add('2026-11-01', 200000, 'salary', 'income')
    const user = await setup()
    expect(zone('Necessità').querySelector('.sr-only')!.textContent).toBe('Necessità, 1.000,00\u00a0€ da spendere, spesi 0,00\u00a0€ su 1.000,00\u00a0€')
    expect(zone('Risparmio').textContent).toContain("+1.600,00\u00a0€ sull'obiettivo")

    await pick(user, 'Ottobre 2026')
    await vi.waitFor(() =>
      expect(zone('Necessità').querySelector('.sr-only')!.textContent).toBe('Necessità, 100,00\u00a0€ non spesi, spesi 900,00\u00a0€ su 1.000,00\u00a0€'),
    )
    expect(zone('Risparmio').textContent).toContain("+200,00\u00a0€ sull'obiettivo")
  })

  // Spec monthly-overview, requisito "Mese senza entrate"
  it('senza entrate: solo lo speso e "Aggiungi entrata" nel riquadro del Risparmio', async () => {
    await add('2026-11-02', 12000, 'housing')
    const onAddIncome = vi.fn()
    const user = await setup(undefined, onAddIncome)
    await vi.waitFor(() => expect(screen.getByText("Aggiungi un'entrata per calcolare budget e risparmio")).toBeTruthy())
    expect(zone('Necessità').querySelector('.sr-only')!.textContent).toBe('Necessità, 120,00\u00a0€ spesi')
    await user.click(screen.getByRole('button', { name: 'Aggiungi entrata' }))
    expect(onAddIncome).toHaveBeenCalled()
  })

  it('il tab Categorie mostra le spese per categoria dello stesso mese, con il riepilogo e la barra del mese', async () => {
    await add('2026-10-01', 100000, 'salary', 'income')
    await add('2026-10-05', 2500, 'restaurants')
    const user = await setup()
    await pick(user, 'Ottobre 2026')
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))

    const ranking = await screen.findByRole('list', { name: 'Spese per categoria' })
    await vi.waitFor(() => expect(within(ranking).getByRole('listitem').textContent).toBe('Ristoranti Desideri 25,00\u00a0€ 100%'))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ottobre 2026')
    expect(zone('Desideri').querySelector('.sr-only')!.textContent).toContain('spesi 25,00\u00a0€')
    expect(screen.getByRole('button', { name: 'Aggiungi movimento' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Mese' })).toBeTruthy()

    await pick(user, 'Novembre 2026')
    expect(await screen.findByText('Nessuna spesa a Novembre 2026.')).toBeTruthy()
  })

  // Bug: con il waffle la riga delle tab parte in basso e copriva il FAB, che non aveva z-index.
  // jsdom non calcola la sovrapposizione: si confrontano i livelli z delle classi Tailwind
  it('barra del mese e "+" stanno sopra la riga delle tab fissa in alto', async () => {
    await setup()
    const z = (el: Element) => Number(/(?:^|\s)z-(\d+)/.exec(el.className)?.[1] ?? 0)
    const bar = screen.getByRole('button', { name: 'Aggiungi movimento' }).parentElement!
    expect(bar.contains(screen.getByRole('navigation', { name: 'Mese' }))).toBe(true)
    expect(z(bar)).toBeGreaterThan(z(screen.getByRole('tablist')))
  })

  const scrollTo = (y: number) => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    fireEvent.scroll(window)
  }

  // Spec navigation, requisito "Barra del mese": non cambia forma con lo scroll
  it('il "+" non ha etichetta e non cambia scorrendo', async () => {
    await setup()
    const add = screen.getByRole('button', { name: 'Aggiungi movimento' })
    const before = add.outerHTML
    expect(add.textContent).toBe('')
    scrollTo(300)
    scrollTo(250)
    expect(add.outerHTML).toBe(before)
    scrollTo(0)
  })

  // Spec monthly-overview, scenario "Tab fisse in alto"
  it('dopo 48 px di scroll il nome del mese resta fisso in alto, nascosto allo screen reader', async () => {
    await setup()
    const pinned = () => document.querySelector<HTMLElement>('[data-pinned-month]')
    expect(pinned()).toBeNull()
    scrollTo(48)
    expect(pinned()).toBeNull()
    scrollTo(49)
    expect(pinned()!.textContent).toBe('Novembre 2026')
    expect(pinned()!.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('tablist').style.top).toBe('2.25rem')
    scrollTo(10)
    expect(pinned()).toBeNull()
    scrollTo(0)
  })

  it('"+" apre un nuovo movimento e un movimento apre la modifica', async () => {
    const id = await add('2026-11-03', 1000, 'groceries')
    const onOpen = vi.fn()
    const user = await setup(onOpen)

    await user.click(screen.getByRole('button', { name: 'Aggiungi movimento' }))
    expect(onOpen).toHaveBeenLastCalledWith()

    await user.click(await screen.findByRole('button', { name: /Spesa alimentare/ }))
    expect(onOpen).toHaveBeenLastCalledWith(expect.objectContaining({ id }))
  })

  // Spec monthly-overview, scenario "Riga che si apre"
  it('ogni riga dell\'elenco ha una freccia dopo l\'importo, senza cambiare il nome della riga', async () => {
    await db.transactions.add({ date: '2026-11-03', amountCents: 1000, kind: 'expense', categoryId: 'groceries', note: 'mercato' })
    await setup()
    const row = await screen.findByRole('button', { name: /Spesa alimentare/ })
    const icon = row.lastElementChild!
    expect(icon.tagName).toBe('svg')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(row.textContent).toBe('mercato Spesa alimentare−10,00\u00a0€')
  })

  // Spec monthly-overview, scenari "Riga con descrizione" e "Nota lunga"
  it('con la descrizione la riga mostra la descrizione e sotto, più piccola, la categoria', async () => {
    await db.transactions.add({ date: '2026-11-03', amountCents: 1000, kind: 'expense', categoryId: 'groceries', note: 'mercato' })
    await setup()
    // Lettura: descrizione, categoria, importo, tutto testo visibile
    const row = await screen.findByRole('button', { name: /^mercato Spesa alimentare\s?−10,00/ })
    expect(row.querySelector('.sr-only')).toBeNull()
    const note = within(row).getByText('mercato')
    const category = within(row).getByText('Spesa alimentare')
    expect(note.className).toContain('line-clamp-2')
    expect(note.className).toContain('wrap-break-word')
    expect(note.className).not.toContain('text-sm')
    expect(category.className).toContain('text-sm')
    expect(category.className).toContain('text-text-tertiary')
    // Categoria dopo la descrizione, nella stessa colonna, che non allarga la riga (min-w-0)
    expect(note.nextElementSibling).toBe(category)
    expect(note.parentElement!.className).toContain('min-w-0')
  })

  // Spec monthly-overview, scenario "Riga senza descrizione"
  it('senza descrizione, o con una descrizione vuota, la riga mostra solo il nome della categoria', async () => {
    await add('2026-11-03', 2500, 'restaurants')
    await db.transactions.add({ date: '2026-11-02', amountCents: 1000, kind: 'expense', categoryId: 'groceries', note: '' })
    await setup()
    for (const name of ['Ristoranti', 'Spesa alimentare']) {
      const row = await screen.findByRole('button', { name: new RegExp(`^${name}`) })
      expect(row.textContent).toMatch(new RegExp(`^${name}−`))
      expect(within(row).getByText(name).className).not.toContain('text-sm')
    }
  })

  // Spec monthly-overview, scenario "Icona della categoria"
  it('ogni riga dell\'elenco ha a sinistra l\'icona della sua categoria nel cerchio del bucket, senza cambiare il nome della riga', async () => {
    await add('2026-11-03', 2500, 'restaurants')
    await add('2026-11-02', 150000, 'salary', 'income')
    await setup()
    const rows = [
      { row: await screen.findByRole('button', { name: /^Ristoranti/ }), Icon: ForkKnifeIcon, fill: 'bg-chart-soft', text: 'Ristoranti−25,00\u00a0€' },
      { row: screen.getByRole('button', { name: /^Stipendio/ }), Icon: BriefcaseIcon, fill: 'bg-success', text: 'Stipendio+1.500,00\u00a0€' },
    ]
    for (const { row, Icon, fill, text } of rows) {
      const circle = row.firstElementChild as HTMLElement
      expect(circle.getAttribute('aria-hidden')).toBe('true')
      expect(circle.className).toContain(fill)
      expect(circle.style.width).toBe('2.25rem')
      // Stessi tracciati dell'icona della categoria
      const { container } = render(<Icon />, { wrapper: IconProvider })
      expect(circle.querySelector('svg')!.innerHTML).toBe(container.querySelector('svg')!.innerHTML)
      expect(row.textContent).toBe(text)
    }
  })

  // Spec sounds, requisito "Suoni dei pulsanti"
  it('"+" riproduce il suono di aggiunta solo con i suoni attivi', async () => {
    const onOpen = vi.fn()
    let user = await setup(onOpen)
    await user.click(screen.getByRole('button', { name: 'Aggiungi movimento' }))
    expect(playSound).toHaveBeenCalledExactlyOnceWith('add')
    expect(onOpen).toHaveBeenCalledTimes(1)

    cleanup()
    vi.mocked(playSound).mockClear()
    await db.settings.put({ id: 'default', idealPct: { essentials: 30, pleasure: 20, savings: 50 }, soundsEnabled: false })
    user = await setup(onOpen)
    await user.click(screen.getByRole('button', { name: 'Aggiungi movimento' }))
    expect(playSound).not.toHaveBeenCalled()
    expect(onOpen).toHaveBeenCalledTimes(2)
  })

  // Bug: al cambio mese compariva per un attimo l'invito ad aggiungere le entrate
  it('cambiando mese non mostra l\'invito ad aggiungere le entrate prima di avere i dati', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await add('2026-12-01', 100000, 'salary', 'income')
    await setup()
    // fireEvent: nessuna attesa dopo il click, i dati del nuovo mese non sono ancora arrivati
    fireEvent.click(calendar())
    fireEvent.click(screen.getByRole('button', { name: /^Dicembre 2026\b/ }))

    expect(screen.queryByRole('button', { name: 'Aggiungi entrata' })).toBeNull()
    expect(screen.queryByText('Nessun movimento in questo mese.')).toBeNull()
    expect(await screen.findByRole('list', { name: 'Bucket del mese' })).toBeTruthy()
  })

  const content = () => screen.getByRole('tablist').parentElement!.parentElement!

  it('swipe a sinistra mostra il mese successivo, swipe a destra il precedente', async () => {
    await setup(undefined, undefined, '2026-10')
    drag(-150)
    await vi.waitFor(() => expect(title()).toBe('Novembre 2026'))
    // a fine scorrimento il contenuto non resta spostato
    await vi.waitFor(() => expect(content().style.transform).toBe(''))

    drag(150)
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2026'))
  })

  // Spec monthly-overview, scenario "Swipe al mese corrente"
  it('dal mese corrente lo swipe a sinistra riporta il contenuto al suo posto e non cambia mese', async () => {
    await setup()
    drag(-150)
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Novembre 2026')
    expect(content().style.transform).toBe('')
  })

  it('da un mese futuro lo swipe a sinistra non cambia mese, quello a destra torna indietro', async () => {
    await setup(undefined, undefined, '2027-02')
    drag(-150)
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Febbraio 2027')
    drag(150)
    await vi.waitFor(() => expect(title()).toBe('Gennaio 2027'))
  })

  it('un secondo swipe durante lo scorrimento è ignorato', async () => {
    await setup(undefined, undefined, '2026-10')
    drag(-150) // verso novembre: il mese cambia dopo lo scorrimento in uscita
    drag(-150) // prima della fine dello scorrimento
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Novembre 2026')
  })

  it('una freccia toccata durante lo scorrimento dello swipe non viene annullata', async () => {
    await setup(undefined, undefined, '2026-10')
    drag(-150) // verso novembre: il mese cambia dopo lo scorrimento in uscita
    fireEvent.click(prev()) // prima della fine dello scorrimento: verso settembre
    await new Promise((r) => setTimeout(r, 500))
    // valgono entrambi i gesti: −1 +1
    expect(title()).toBe('Ottobre 2026')
  })

  it('con la riduzione delle animazioni lo swipe cambia mese subito, senza scorrimento', async () => {
    reducedMotion = true
    await setup()
    drag(150)
    expect(title()).toBe('Ottobre 2026')
  })

  it('uno swipe sotto un quarto della larghezza non cambia mese', async () => {
    await setup()
    drag(-90) // soglia: 100 px su 400
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Novembre 2026')
  })

  it('lo scroll verticale e il trascinamento del mouse non cambiano mese', async () => {
    await setup()
    drag(-60, 200) // più verticale che orizzontale
    drag(-150, 0, 'mouse')
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Novembre 2026')
  })
  // Spec monthly-overview, requisito "Vai al mese"
  describe('Vai al mese', () => {
    // Spec monthly-overview, scenario "Titolo per lo screen reader"
    it('il titolo non è un pulsante; il calendario apre il dialog, con il mese all\'inizio del nome', async () => {
      await setup()
      expect(within(screen.getByRole('heading', { level: 1 })).queryByRole('button')).toBeNull()
      expect(calendar().getAttribute('aria-label')).toBe('Novembre 2026, scegli il mese')
      expect(calendar().getAttribute('aria-haspopup')).toBe('dialog')
      expect(title()).toBe('Novembre 2026')
    })

    // Spec monthly-overview, scenario "Annuncio del nuovo mese"
    it('l\'annuncio del cambio di mese è sul titolo e dice solo il mese', async () => {
      const user = await setup()
      const h1 = screen.getByRole('heading', { level: 1 })
      expect(h1.getAttribute('aria-live')).toBe('polite')
      // Nessun'altra regione live nella schermata, che ripeterebbe l'annuncio (quella del dialog è per l'anno)
      expect([...screen.getByRole('main').querySelectorAll('[aria-live]')]).toEqual([h1])
      await user.click(prev())
      expect(h1.textContent).toBe('Ottobre 2026')
    })

    it('calendario, anno precedente e giugno portano a giugno 2025, con il focus di ritorno sul calendario', async () => {
      const user = await setup()
      await user.click(calendar())
      const dialog = await screen.findByRole('dialog', { name: 'Vai al mese' })
      await user.click(within(dialog).getByRole('button', { name: 'Mostra il 2025' }))
      await user.click(within(dialog).getByRole('button', { name: /^Giugno 2025\b/ }))
      expect(title()).toBe('Giugno 2025')
      expect(screen.queryByRole('dialog')).toBeNull()
      await vi.waitFor(() => expect(document.activeElement).toBe(calendar()))
    })

    it('"Annulla" chiude senza cambiare mese', async () => {
      const user = await setup()
      await user.click(calendar())
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Mostra il 2025' }))
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Annulla' }))
      expect(title()).toBe('Novembre 2026')
      await vi.waitFor(() => expect(document.activeElement).toBe(calendar()))
    })

    it('uno swipe sul dialog aperto non cambia mese', async () => {
      const user = await setup()
      await user.click(calendar())
      const dialog = await screen.findByRole('dialog')
      const at = (x: number) => ({ pointerId: 1, pointerType: 'touch', clientX: x, clientY: 300 })
      Object.defineProperty(screen.getByRole('main'), 'offsetWidth', { value: 400, configurable: true })
      fireEvent.pointerDown(dialog, at(300))
      fireEvent.pointerMove(dialog, at(200))
      fireEvent.pointerMove(dialog, at(100))
      fireEvent.pointerUp(dialog, at(100))
      await new Promise((r) => setTimeout(r, 300)) // oltre la durata dello scorrimento
      expect(title()).toBe('Novembre 2026')
    })

    // Spec monthly-overview, scenario "Controlli del mese in gruppo"
    it('i controlli del mese stanno nel gruppo "Mese", dopo l\'elenco e prima del "+"', async () => {
      const user = await setup()
      await pick(user, 'Ottobre 2026')
      const nav = screen.getByRole('navigation', { name: 'Mese' })
      expect(within(nav).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
        'Vai a settembre 2026',
        'Ottobre 2026, scegli il mese',
        'Vai a novembre 2026',
        'Nov, torna a novembre 2026',
      ])
      const follows = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
      const settings = screen.getByRole('button', { name: 'Apri le impostazioni' })
      expect(follows(settings, screen.getByRole('tablist'))).toBe(true)
      expect(follows(screen.getAllByRole('tabpanel', { hidden: true }).at(-1)!, nav)).toBe(true)
      expect(follows(nav, screen.getByRole('button', { name: 'Aggiungi movimento' }))).toBe(true)
    })

    it('nessuna violazione axe con il dialog aperto', async () => {
      const user = await setup()
      await user.click(calendar())
      await screen.findByRole('dialog')
      expect(await axeViolations()).toEqual([])
    })
  })
})
