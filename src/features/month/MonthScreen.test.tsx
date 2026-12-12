// @vitest-environment jsdom
import 'fake-indexeddb/auto'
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

// jsdom non implementa <dialog>: stub minimo, come nei test del form
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
    // Come il browser: focus sull'elemento con autofocus, altrimenti sul primo pulsante
    ;(this.querySelector<HTMLElement>('[autofocus]') ?? this.querySelector<HTMLElement>('button'))?.focus()
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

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
function Harness({ onOpen = () => {} }: { onOpen?: (tx?: Transaction) => void }) {
  const [month, setMonth] = useState('2026-11')
  const [tab, setTab] = useState<MonthTab>('transactions')
  return <MonthScreen month={month} onMonthChange={setMonth} tab={tab} onTabChange={setTab} onOpen={onOpen} onSettings={() => {}} />
}

async function setup(onOpen?: (tx?: Transaction) => void) {
  render(<Harness onOpen={onOpen} />, { wrapper: IconProvider })
  // Dati caricati: con entrate compaiono i bucket, senza entrate solo l'invito
  await vi.waitFor(() =>
    expect(screen.queryByRole('list', { name: 'Ripartizione delle entrate' }) ?? screen.queryByText(/Aggiungi le entrate del mese/)).toBeTruthy(),
  )
  return userEvent.setup()
}

function bucket(name: string) {
  const list = screen.getByRole('list', { name: 'Ripartizione delle entrate' })
  return within(list).getAllByRole('listitem').find((li) => li.textContent!.startsWith(name))!
}

/** Barra decorativa del bucket: riempimento e tacca dell'ideale. */
function bar(name: string) {
  const [fill, ideal] = bucket(name).querySelectorAll<HTMLElement>('[aria-hidden="true"] > div')
  return { fill, ideal }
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
const titleButton = () => within(screen.getByRole('heading', { level: 1 })).getByRole('button')
// Frecce del mese: il nome cambia con il mese di arrivo
const prev = () => screen.getAllByRole('button', { name: /^Vai a / })[0]
const next = () => screen.getAllByRole('button', { name: /^Vai a / })[1]

/** Cambio di mese con il dialog "Vai al mese": titolo, frecce dell'anno fino all'anno giusto, mese. */
async function pick(user: ReturnType<typeof userEvent.setup>, label: string) {
  await user.click(titleButton())
  const dialog = screen.getByRole('dialog', { name: 'Vai al mese' })
  const target = Number(label.slice(-4))
  for (;;) {
    const year = Number(within(dialog).getByText(/^\d{4}$/, { selector: 'p:not([aria-live])' }).textContent)
    if (year === target) break
    await user.click(within(dialog).getByRole('button', { name: `Mostra il ${year < target ? year + 1 : year - 1}` }))
  }
  await user.click(within(dialog).getByRole('button', { name: label }))
}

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
  it('con il Tab il focus segue l\'ordine visivo: titolo, frecce, impostazioni, tab, movimenti, FAB', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    const user = await setup()
    await screen.findByRole('list', { name: 'Movimenti' })
    const order = []
    for (let i = 0; i < 7; i++) {
      await user.tab()
      const el = document.activeElement!
      order.push(el.getAttribute('aria-label') ?? el.textContent)
    }
    expect(order).toEqual(['Novembre 2026, scegli il mese', 'Vai a ottobre 2026', 'Vai a dicembre 2026', 'Apri le impostazioni', 'Movimenti', expect.stringMatching(/^Stipendio\+1\.000,00/), 'Aggiungi movimento'])
  })

  it('nessuna violazione axe senza entrate e senza movimenti', async () => {
    await setup()
    expect(await axeViolations()).toEqual([])
  })

  it('ha un solo h1 con il mese, e le regioni main e nav', async () => {
    await setup()
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Novembre 2026'])
    expect(screen.getByRole('main')).toBeTruthy()
    expect(screen.getByRole('navigation')).toBeTruthy()
  })

  it('il dialog cambia mese senza limiti sul passato e la schermata mostra i dati del mese scelto', async () => {
    await add('2026-10-10', 300000, 'salary', 'income')
    await add('2026-11-10', 100000, 'salary', 'income')
    const user = await setup()
    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toContain('1.000,00'))

    await pick(user, 'Ottobre 2026')
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2026'))
    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toContain('3.000,00'))

    await pick(user, 'Ottobre 2024')
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2024'))
  })

  it('le frecce cambiano mese senza limiti sul passato e mostrano i dati del mese scelto', async () => {
    await add('2026-10-10', 300000, 'salary', 'income')
    await add('2026-11-10', 100000, 'salary', 'income')
    const user = await setup()
    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toContain('1.000,00'))

    await user.click(prev())
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2026'))
    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toContain('3.000,00'))

    for (let i = 0; i < 24; i++) await user.click(prev())
    await vi.waitFor(() => expect(title()).toBe('Ottobre 2024'))

    await user.click(next())
    await vi.waitFor(() => expect(title()).toBe('Novembre 2024'))
  })

  // Spec accessibility, scenario "Nomi dei controlli"
  it('le frecce hanno un nome con il verbo e il mese di arrivo, anche tra anni', async () => {
    const user = await setup()
    expect([prev(), next()].map((b) => b.getAttribute('aria-label'))).toEqual(['Vai a ottobre 2026', 'Vai a dicembre 2026'])
    await user.click(next())
    expect([prev(), next()].map((b) => b.getAttribute('aria-label'))).toEqual(['Vai a novembre 2026', 'Vai a gennaio 2027'])
  })

  it('"Mese corrente" compare solo fuori dal mese corrente e riporta a oggi', async () => {
    const user = await setup()
    expect(screen.queryByRole('button', { name: 'Mese corrente' })).toBeNull()

    await pick(user, 'Settembre 2026')
    await user.click(screen.getByRole('button', { name: 'Mese corrente' }))

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Novembre 2026')
    expect(screen.queryByRole('button', { name: 'Mese corrente' })).toBeNull()
    // il pulsante sparisce: il focus non va perso
    expect(document.activeElement).toBe(prev())
  })

  it('Essenziali entro l\'ideale: speso, quanto resta, nessuna icona', async () => {
    await add('2026-11-01', 100000, 'salary', 'income') // ideale Essenziali 30% = 300 €
    await add('2026-11-02', 20000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bucket('Spese essenziali').textContent).toContain('Spese essenziali200,00\u00a0€'))
    expect(bucket('Spese essenziali').textContent).toContain('Puoi spendere ancora 100,00\u00a0€')
    expect(bucket('Spese essenziali').querySelector('svg')).toBeNull()
  })

  it('Essenziali oltre l\'ideale: speso, sforamento e icona di avviso', async () => {
    await add('2026-11-01', 100000, 'salary', 'income') // ideale Essenziali 30% = 300 €
    await add('2026-11-02', 35000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bucket('Spese essenziali').textContent).toContain('Spese essenziali350,00\u00a0€'))
    expect(bucket('Spese essenziali').textContent).toContain('Hai speso 50,00\u00a0€ in più')
    expect(bucket('Spese essenziali').querySelector('svg[aria-hidden="true"]')).toBeTruthy()
  })

  it('Risparmi calcolato: entrate − Essenziali − Piacere, accanto al nome e senza riga sotto', async () => {
    await add('2026-11-25', 180000, 'salary', 'income')
    await add('2026-11-25', 20000, 'utilities')
    await add('2026-11-25', 2300, 'gifts')
    await setup()

    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toBe('Risparmi1.577,00\u00a0€'))
    expect(bucket('Risparmi').querySelector('svg')).toBeNull()
  })

  it('Essenziali al limite: nessun residuo da spendere, nessuna icona', async () => {
    await add('2026-11-01', 100000, 'salary', 'income') // ideale Essenziali 30% = 300 €
    await add('2026-11-02', 30000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bucket('Spese essenziali').textContent).toContain('Hai raggiunto il limite'))
    expect(bucket('Spese essenziali').querySelector('svg')).toBeNull()
  })

  it('mostra le entrate del mese in una riga sopra le barre', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await setup()

    await vi.waitFor(() => expect(screen.getByText('Entrate').parentElement!.textContent).toBe('Entrate1.000,00\u00a0€'))
  })

  it('il residuo è limitato dai soldi rimasti nel mese', async () => {
    await add('2026-11-01', 100000, 'salary', 'income') // ideale Piacere 20% = 200 €
    await add('2026-11-02', 85000, 'housing') // restano 150 €
    await setup()

    await vi.waitFor(() => expect(bucket('Spese di piacere').textContent).toContain('Puoi spendere ancora 150,00\u00a0€'))
  })

  it('entrate finite: il bucket con budget lo dice, senza icona; Risparmi non ha riga', async () => {
    await add('2026-11-01', 10000, 'salary', 'income')
    await add('2026-11-02', 10000, 'utilities')
    await setup()

    await vi.waitFor(() => expect(bucket('Spese di piacere').textContent).toContain('Le entrate del mese sono finite'))
    expect(bucket('Spese di piacere').querySelector('svg')).toBeNull()
    expect(bucket('Risparmi').textContent).toBe('Risparmi0,00\u00a0€')
  })

  it('Risparmi negativo: segno meno tipografico e barra vuota', async () => {
    await add('2026-11-01', 10000, 'salary', 'income')
    await add('2026-11-02', 12000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bucket('Risparmi').textContent).toContain('Risparmi\u221220,00\u00a0€'))
    expect(bar('Risparmi').fill.style.width).toBe('0%')
  })

  it('le barre hanno una sola scala sulle entrate, con la tacca sull\'ideale', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await add('2026-11-02', 25000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bar('Spese essenziali').fill.style.width).toBe('25%'))
    expect(bar('Spese essenziali').ideal.style.left).toBe('30%')
    expect(bar('Spese di piacere').ideal.style.left).toBe('20%')
    expect(bar('Risparmi').fill.style.width).toBe('75%')
    expect(bar('Risparmi').ideal.style.left).toBe('50%')
  })

  it('spese oltre le entrate: la barra si ferma alla larghezza piena', async () => {
    await add('2026-11-01', 10000, 'salary', 'income')
    await add('2026-11-02', 15000, 'housing')
    await setup()

    await vi.waitFor(() => expect(bar('Spese essenziali').fill.style.width).toBe('100%'))
    expect(bucket('Spese essenziali').textContent).toContain('Hai speso 120,00\u00a0€ in più')
  })

  it('usa le percentuali salvate nelle impostazioni', async () => {
    await db.settings.put({ id: 'default', idealPct: { essentials: 50, pleasure: 30, savings: 20 }, soundsEnabled: true })
    await add('2026-11-01', 100000, 'salary', 'income')
    await setup()
    await vi.waitFor(() => expect(bucket('Spese essenziali').textContent).toContain('Puoi spendere ancora 500,00\u00a0€'))
    expect(bar('Spese essenziali').ideal.style.left).toBe('50%')
  })

  it('senza entrate mostra solo l\'invito ad aggiungerne una, senza bucket', async () => {
    await setup()
    expect(screen.getByText(/Aggiungi le entrate del mese/)).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Ripartizione delle entrate' })).toBeNull()
  })

  it('senza entrate ma con spese nasconde i bucket e lascia le spese nei movimenti', async () => {
    await add('2026-11-03', 20000, 'groceries')
    await setup()
    expect(screen.getByText(/Aggiungi le entrate del mese/)).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Ripartizione delle entrate' })).toBeNull()
    expect(screen.getByRole('list', { name: 'Movimenti' }).textContent).toContain('200,00')
  })

  it('elenca i movimenti del mese dal più recente', async () => {
    await add('2026-11-03', 1000, 'groceries')
    await add('2026-11-20', 2000, 'restaurants')
    await add('2026-11-10', 3000, 'travel')
    await add('2026-10-31', 4000, 'gifts')
    await setup()

    await screen.findByRole('list', { name: 'Movimenti' })
    await vi.waitFor(() => expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3))
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Venerdì 20',
      'Martedì 10',
      'Martedì 3',
    ])
    expect(screen.getByRole('list', { name: 'Venerdì 20' }).textContent).toContain('Ristoranti')
    expect(screen.getByRole('list', { name: 'Martedì 3' }).textContent).toContain('Spesa alimentare')
  })

  it('raggruppa i movimenti dello stesso giorno sotto una sola data, dall\'ultimo inserito', async () => {
    await add('2026-11-03', 1000, 'groceries')
    await add('2026-11-03', 2000, 'restaurants')
    await setup()

    await vi.waitFor(() => expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1))
    const day = screen.getByRole('list', { name: 'Martedì 3' })
    expect(within(day).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Ristoranti−20,00 €',
      'Spesa alimentare−10,00 €',
    ])
  })

  it('le entrate hanno importo verde con "+", le uscite colore neutro con "−"', async () => {
    await add('2026-11-03', 100000, 'salary', 'income')
    await add('2026-11-03', 1000, 'groceries')
    await setup()

    const income = await screen.findByText(/^\+1\.000,00/)
    const expense = await screen.findByText(/^−10,00/)
    expect(income.className).toContain('text-success')
    expect(expense.className).not.toContain('text-success')
  })

  it('le tab sono "Movimenti" e "Categorie", sotto le barre; Movimenti è la prima', async () => {
    await add('2026-11-01', 100000, 'salary', 'income')
    await setup()
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Movimenti', 'Categorie'])
    expect(screen.getByRole('tab', { name: 'Movimenti' }).getAttribute('aria-selected')).toBe('true')
    // le barre precedono le tab e non stanno in nessun pannello
    const bars = await screen.findByRole('list', { name: 'Ripartizione delle entrate' })
    expect(bars.closest('[role="tabpanel"]')).toBeNull()
    expect(bars.compareDocumentPosition(screen.getByRole('tablist')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('il tab Categorie mostra la ripartizione dello stesso mese, con intestazione e barre visibili', async () => {
    await add('2026-10-01', 100000, 'salary', 'income')
    await add('2026-10-05', 2500, 'restaurants')
    const user = await setup()
    await pick(user, 'Ottobre 2026')
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))

    const pleasure = await screen.findByRole('region', { name: 'Spese di piacere' })
    await vi.waitFor(() => expect(within(pleasure).getByRole('listitem').textContent).toBe('Ristoranti25,00\u00a0€'))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ottobre 2026')
    expect(bucket('Spese di piacere').textContent).toContain('Spese di piacere25,00\u00a0€')
    expect(screen.getByRole('button', { name: 'Aggiungi movimento' })).toBeTruthy()

    await pick(user, 'Novembre 2026')
    expect(await screen.findByText('Nessuna spesa a Novembre 2026.')).toBeTruthy()
  })

  it('il FAB si stringe scorrendo in basso oltre 100 px e torna esteso scorrendo in alto', async () => {
    await setup()
    const label = screen.getByTestId('fab-label')
    const scrollTo = (y: number) => {
      Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
      fireEvent.scroll(window)
    }
    const extended = () => !label.className.includes('max-w-0')

    expect(label.textContent).toBe('Aggiungi')
    expect(extended()).toBe(true)

    scrollTo(80) // entro i primi 100 px resta esteso
    expect(extended()).toBe(true)

    scrollTo(300)
    expect(extended()).toBe(false)
    expect(screen.getByRole('button', { name: 'Aggiungi movimento' })).toBeTruthy()

    scrollTo(250)
    expect(extended()).toBe(true)

    scrollTo(400)
    scrollTo(50)
    expect(extended()).toBe(true)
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
    expect(row.textContent).toBe('Spesa alimentaremercato−10,00\u00a0€')
  })

  // Spec monthly-overview, scenario "Icona della categoria"
  it('ogni riga dell\'elenco ha a sinistra l\'icona della sua categoria, senza cambiare il nome della riga', async () => {
    await add('2026-11-03', 2500, 'restaurants')
    await add('2026-11-02', 150000, 'salary', 'income')
    await setup()
    const rows = [
      { row: await screen.findByRole('button', { name: /^Ristoranti/ }), Icon: ForkKnifeIcon, text: 'Ristoranti−25,00\u00a0€' },
      { row: screen.getByRole('button', { name: /^Stipendio/ }), Icon: BriefcaseIcon, text: 'Stipendio+1.500,00\u00a0€' },
    ]
    for (const { row, Icon, text } of rows) {
      const icon = row.firstElementChild!
      expect(icon.tagName).toBe('svg')
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      // Stessi tracciati dell'icona della categoria
      const { container } = render(<Icon />, { wrapper: IconProvider })
      expect(icon.innerHTML).toBe(container.querySelector('svg')!.innerHTML)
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
    fireEvent.click(titleButton())
    fireEvent.click(screen.getByRole('button', { name: 'Dicembre 2026' }))

    expect(screen.queryByText(/Aggiungi le entrate del mese/)).toBeNull()
    expect(screen.queryByText('Nessun movimento in questo mese.')).toBeNull()
    expect(await screen.findByRole('list', { name: 'Ripartizione delle entrate' })).toBeTruthy()
  })

  it('swipe a sinistra mostra il mese successivo, swipe a destra il precedente', async () => {
    await setup()
    drag(-150)
    await vi.waitFor(() => expect(title()).toBe('Dicembre 2026'))
    // a fine scorrimento il contenuto non resta spostato
    await vi.waitFor(() => expect(screen.getByRole('tablist').parentElement!.parentElement!.style.transform).toBe(''))

    drag(150)
    await vi.waitFor(() => expect(title()).toBe('Novembre 2026'))
  })

  it('un secondo swipe durante lo scorrimento è ignorato', async () => {
    await setup()
    drag(-150) // verso dicembre: il mese cambia dopo lo scorrimento in uscita
    drag(-150) // prima della fine dello scorrimento
    await new Promise((r) => setTimeout(r, 500))
    expect(title()).toBe('Dicembre 2026')
  })

  it('una freccia toccata durante lo scorrimento dello swipe non viene annullata', async () => {
    await setup()
    drag(-150) // verso dicembre: il mese cambia dopo lo scorrimento in uscita
    fireEvent.click(prev()) // prima della fine dello scorrimento: verso ottobre
    await new Promise((r) => setTimeout(r, 500))
    // valgono entrambi i gesti: +1 −1
    expect(title()).toBe('Novembre 2026')
  })

  it('con la riduzione delle animazioni lo swipe cambia mese subito, senza scorrimento', async () => {
    reducedMotion = true
    await setup()
    drag(-150)
    expect(title()).toBe('Dicembre 2026')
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
    it('il titolo è un pulsante che apre un dialog, con il testo visibile all\'inizio del nome', async () => {
      await setup()
      expect(titleButton().getAttribute('aria-label')).toBe('Novembre 2026, scegli il mese')
      expect(titleButton().getAttribute('aria-haspopup')).toBe('dialog')
      expect(title()).toBe('Novembre 2026')
    })

    it('l\'annuncio del cambio di mese dice solo il mese', async () => {
      await setup()
      const live = screen.getByRole('heading', { level: 1 }).querySelector('[aria-live="polite"]')!
      expect(live.textContent).toBe('Novembre 2026')
      expect(screen.getByRole('heading', { level: 1 }).hasAttribute('aria-live')).toBe(false)
    })

    it('titolo, anno precedente e giugno portano a giugno 2025, con il focus di ritorno sul titolo', async () => {
      const user = await setup()
      await user.click(titleButton())
      const dialog = screen.getByRole('dialog', { name: 'Vai al mese' })
      await user.click(within(dialog).getByRole('button', { name: 'Mostra il 2025' }))
      await user.click(within(dialog).getByRole('button', { name: 'Giugno 2025' }))
      expect(title()).toBe('Giugno 2025')
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(document.activeElement).toBe(titleButton())
    })

    it('"Annulla" chiude senza cambiare mese', async () => {
      const user = await setup()
      await user.click(titleButton())
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Mostra il 2025' }))
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Annulla' }))
      expect(title()).toBe('Novembre 2026')
      expect(document.activeElement).toBe(titleButton())
    })

    it('uno swipe sul dialog aperto non cambia mese', async () => {
      const user = await setup()
      await user.click(titleButton())
      const dialog = screen.getByRole('dialog')
      const at = (x: number) => ({ pointerId: 1, pointerType: 'touch', clientX: x, clientY: 300 })
      Object.defineProperty(screen.getByRole('main'), 'offsetWidth', { value: 400, configurable: true })
      fireEvent.pointerDown(dialog, at(300))
      fireEvent.pointerMove(dialog, at(200))
      fireEvent.pointerMove(dialog, at(100))
      fireEvent.pointerUp(dialog, at(100))
      await new Promise((r) => setTimeout(r, 300)) // oltre la durata dello scorrimento
      expect(title()).toBe('Novembre 2026')
    })

    it('frecce e "Mese corrente" stanno nel gruppo del mese, prima delle impostazioni', async () => {
      const user = await setup()
      await pick(user, 'Ottobre 2026')
      const nav = screen.getByRole('navigation', { name: 'Mese' })
      expect(within(nav).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual([
        'Ottobre 2026, scegli il mese',
        'Vai a settembre 2026',
        'Vai a novembre 2026',
        'Mese corrente',
      ])
      const settings = screen.getByRole('button', { name: 'Apri le impostazioni' })
      expect(nav.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('nessuna violazione axe con il dialog aperto', async () => {
      const user = await setup()
      await user.click(titleButton())
      expect(await axeViolations()).toEqual([])
    })
  })
})
