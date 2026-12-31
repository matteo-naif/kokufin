// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { db } from '@/data/db'
import { axeViolations } from '@/lib/axe'

// jsdom non riproduce audio
vi.mock('@/lib/sound', () => ({ playSound: vi.fn() }))

beforeAll(() => {
  // Solo Date: timer veri per Dexie e user-event
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 25))
})
afterAll(() => vi.useRealTimers())

beforeAll(() => {
  // jsdom non implementa la cattura del puntatore, che sonner usa al tocco di un toast
  Element.prototype.setPointerCapture = () => {}
})

beforeEach(async () => {
  await db.transactions.clear()
  await db.settings.clear()
})
afterEach(() => {
  cleanup()
  toast.dismiss()
})

/** Avvia l'app all'indirizzo `hash`, con il mese come voce precedente quando serve. */
async function start(hash = '#/') {
  history.replaceState(null, '', `/${hash}`)
  render(<App />)
  return userEvent.setup()
}

function h1() {
  return screen.getByRole('heading', { level: 1 }).textContent
}

/** Dal mese corrente (novembre 2026) a ottobre 2026 con il dialog "Vai al mese". */
async function goToOctober(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Novembre 2026, scegli il mese' }))
  await user.click(within(await screen.findByRole('dialog', { name: 'Vai al mese' })).getByRole('button', { name: /^Ottobre 2026\b/ }))
}

/** Tasto Indietro: history.back() è asincrono, si aspetta la vista attesa. */
async function back(expectedH1: string) {
  history.back()
  await waitFor(() => expect(h1()).toBe(expectedH1))
}

describe('App: navigazione', () => {
  it('apre le impostazioni a #/settings e torna al mese con Indietro', async () => {
    const user = await start()
    await screen.findByText("Aggiungi un'entrata per calcolare budget e risparmio") // mese caricato, DB vuoto
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))

    expect(location.hash).toBe('#/settings')
    expect(await screen.findByRole('heading', { level: 1, name: 'Impostazioni' })).toBeTruthy()
    await back('Novembre 2026')
    expect(location.hash).toBe('#/')
  })

  it('apre il nuovo movimento a #/transactions/new; la freccia Indietro toglie la vista dalla cronologia', async () => {
    const user = await start()
    await user.click(await screen.findByRole('button', { name: 'Aggiungi movimento' }))
    expect(location.hash).toBe('#/transactions/new')
    expect(h1()).toBe('Nuovo movimento')

    const length = history.length
    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(location.hash).toBe('#/')
    // tornati indietro, non una nuova voce: Indietro non riapre il form
    expect(history.length).toBe(length)
  })

  it('apre la modifica a #/transactions/{id} con i dati del movimento', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const user = await start()
    await user.click(await screen.findByRole('button', { name: /Spesa alimentare/ }))

    expect(location.hash).toBe(`#/transactions/${id}`)
    expect(h1()).toBe('Modifica movimento')
    expect((screen.getByLabelText('Importo (€)') as HTMLInputElement).value).toBe('5,00')
  })

  it('mantiene mese e tab tornando dalle impostazioni', async () => {
    const user = await start()
    await goToOctober(user)
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))
    await screen.findByRole('heading', { level: 1, name: 'Impostazioni' })

    await back('Ottobre 2026')
    expect(screen.getByRole('tab', { name: 'Categorie' }).getAttribute('aria-selected')).toBe('true')
  })

  it('con un movimento inesistente mostra il mese', async () => {
    await start('#/transactions/999')
    await waitFor(() => expect(location.hash).toBe('#/'))
    expect(h1()).toBe('Novembre 2026')
  })

  it('con un indirizzo sconosciuto mostra il mese', async () => {
    await start('#/nope')
    await waitFor(() => expect(location.hash).toBe('#/'))
    expect(h1()).toBe('Novembre 2026')
  })

  it('aperta direttamente una vista secondaria, Salva porta al mese senza uscire dall\'app', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const user = await start(`#/transactions/${id}`)
    await user.click(await screen.findByRole('button', { name: 'Salva' }))

    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(location.hash).toBe('#/')
  })

  it('dalle impostazioni apre Preferenze, Aspetto e Backup; Indietro risale all\'indice e poi al mese', async () => {
    const user = await start()
    await user.click(await screen.findByRole('button', { name: 'Apri le impostazioni' }))
    await user.click(await screen.findByRole('link', { name: 'Preferenze' }))
    expect(location.hash).toBe('#/settings/preferences')
    expect(await screen.findByRole('heading', { level: 1, name: 'Preferenze' })).toBeTruthy()

    await back('Impostazioni')
    await user.click(screen.getByRole('link', { name: 'Aspetto' }))
    expect(location.hash).toBe('#/settings/appearance')
    expect(h1()).toBe('Aspetto')

    await back('Impostazioni')
    await user.click(screen.getByRole('link', { name: 'Backup' }))
    expect(location.hash).toBe('#/settings/backup')
    expect(h1()).toBe('Backup')

    await back('Impostazioni')
    await back('Novembre 2026')
  })

  // Spec settings, scenario "Uscita senza salvare"
  it('un modello scelto in Preferenze vale subito nel riepilogo; Indietro torna al mese e alla tab di prima', async () => {
    await db.transactions.add({ date: '2026-10-01', amountCents: 100000, kind: 'income', categoryId: 'salary' })
    const user = await start()
    await goToOctober(user)
    await user.click(await screen.findByRole('tab', { name: 'Categorie' }))
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))
    await user.click(await screen.findByRole('link', { name: 'Preferenze' }))
    await user.click(await screen.findByRole('radio', { name: /^Casa al primo posto/ }))
    expect(h1()).toBe('Preferenze')

    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    await waitFor(() => expect(h1()).toBe('Impostazioni'))
    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    await waitFor(() => expect(h1()).toBe('Ottobre 2026'))
    expect(screen.getByRole('tab', { name: 'Categorie' }).getAttribute('aria-selected')).toBe('true')
    const buckets = await screen.findByRole('list', { name: 'Bucket del mese' })
    const ticks = [...buckets.querySelectorAll<HTMLElement>('[data-tick]')].map((t) => t.style.left)
    expect(ticks).toEqual(['60%', '20%'])
  })

  it('la freccia Indietro risale da Backup all\'indice e poi al mese, come il tasto Indietro', async () => {
    const user = await start()
    await user.click(await screen.findByRole('button', { name: 'Apri le impostazioni' }))
    await user.click(await screen.findByRole('link', { name: 'Backup' }))
    await screen.findByRole('heading', { level: 1, name: 'Backup' })

    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    await waitFor(() => expect(h1()).toBe('Impostazioni'))
    expect(location.hash).toBe('#/settings')

    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(location.hash).toBe('#/')
  })

  it.each([
    ['#/settings/preferences', 'Impostazioni', '#/settings'],
    ['#/settings/appearance', 'Impostazioni', '#/settings'],
    ['#/settings/backup', 'Impostazioni', '#/settings'],
    ['#/settings', 'Novembre 2026', '#/'],
    ['#/transactions/new', 'Novembre 2026', '#/'],
  ])('aperta direttamente %s, la freccia Indietro mostra la vista madre', async (hash, parentH1, parentHash) => {
    const user = await start(hash)
    await user.click(await screen.findByRole('button', { name: 'Torna indietro' }))

    await waitFor(() => expect(h1()).toBe(parentH1))
    expect(location.hash).toBe(parentHash)
  })

  // design.md, "Icone": peso, dimensione e aria-hidden fissati da IconProvider.
  // Eccezione: le icone della barra del mese e del "+" sono di 24 px, come nella floating toolbar di Material 3
  it('le icone sono nascoste allo screen reader e hanno la dimensione comune', async () => {
    await start()
    await screen.findByText("Aggiungi un'entrata per calcolare budget e risparmio") // mese caricato, DB vuoto
    const bar = screen.getByRole('button', { name: 'Aggiungi movimento' }).parentElement!
    const icons = [...document.querySelectorAll('svg')]
    expect(icons.length).toBeGreaterThan(0)
    for (const icon of icons) {
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      expect(icon.getAttribute('width')).toBe(bar.contains(icon) ? '24' : '1.25rem')
    }
  })

  // Spec navigation, "Barra del mese": i toast non coprono barra e "+"
  it('nella schermata del mese i toast stanno sopra la barra, nelle altre viste a 16 px', async () => {
    const user = await start()
    await screen.findByText("Aggiungi un'entrata per calcolare budget e risparmio")
    toast.success('Prova')
    const offset = async () => {
      const list = await waitFor(() => {
        const el = document.querySelector<HTMLElement>('[data-sonner-toaster]')
        expect(el).toBeTruthy()
        return el!
      })
      return list.style.getPropertyValue('--mobile-offset-bottom')
    }
    expect(await offset()).toBe('calc(88px + env(safe-area-inset-bottom))')
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))
    await screen.findByRole('heading', { level: 1, name: 'Impostazioni' })
    expect(await offset()).toBe('16px')
  })

  // Bug: passando da un movimento all'altro il form teneva i valori del primo
  it('passando da #/transactions/1 a #/transactions/2 mostra i dati della seconda', async () => {
    await db.transactions.bulkAdd([
      { id: 1, date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' },
      { id: 2, date: '2026-11-04', amountCents: 900, kind: 'expense', categoryId: 'restaurants' },
    ])
    await start('#/transactions/1')
    await waitFor(() => expect((screen.getByLabelText('Importo (€)') as HTMLInputElement).value).toBe('5,00'))

    location.hash = '#/transactions/2'
    await waitFor(() => expect((screen.getByLabelText('Importo (€)') as HTMLInputElement).value).toBe('9,00'))
  })
})

describe('App: dati di esempio', () => {
  const LOAD = 'Carica dati di esempio'

  // Spec monthly-overview, scenario "Caricamento dei dati"
  it("dall'invito della demo mostra il mese corrente con i dati, il toast e il focus sulla tab scelta", async () => {
    const user = await start()
    await goToOctober(user)
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))
    await user.click(await screen.findByRole('button', { name: LOAD }))

    expect(await screen.findByText('Dati di esempio caricati')).toBeTruthy()
    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(await screen.findByRole('heading', { name: /^Hai speso/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: LOAD })).toBeNull()
    expect(screen.queryByText(/^Demo:/)).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Categorie', selected: true }))
  })

  it("dall'invito, nel mese corrente, i dati si rileggono", async () => {
    const user = await start()
    await user.click(await screen.findByRole('button', { name: LOAD }))
    expect(await screen.findByRole('button', { name: /^Stipendio/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: LOAD })).toBeNull()
  })

  it('caricarli dopo aver eliminato l\'ultimo movimento chiude il toast con "Annulla"', async () => {
    await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries', note: 'mio' })
    const user = await start()
    await user.click(await screen.findByRole('button', { name: /mio/ }))
    await user.click(await screen.findByRole('button', { name: 'Elimina' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Elimina' }))
    await screen.findByText('Movimento eliminato')
    await user.click(await screen.findByRole('button', { name: LOAD }))

    await screen.findByText('Dati di esempio caricati')
    await waitFor(() => expect(screen.queryByText('Movimento eliminato')).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }))
  })

  // Spec backup, scenario "Dopo il caricamento"
  it('da Backup torna al mese corrente con i dati e il toast', async () => {
    await db.transactions.add({ date: '2026-10-03', amountCents: 4590, kind: 'expense', categoryId: 'restaurants' })
    const user = await start()
    await goToOctober(user)
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))
    await user.click(await screen.findByRole('link', { name: 'Backup' }))
    await user.click(await screen.findByRole('button', { name: LOAD }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sostituisci' }))

    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(location.hash).toBe('#/')
    expect(await screen.findByText('Dati di esempio caricati')).toBeTruthy()
    expect(await screen.findByRole('button', { name: /^Stipendio/ })).toBeTruthy()
  })
})

// Spec transactions, "Modificare ed eliminare", e user-messages, "Toast con un'azione"
describe('App: cancellare tutti i movimenti', () => {
  // Spec backup, scenari "Senza backup" e "Impostazioni conservate"
  it('torna al mese corrente sulla tab "Movimenti" e conserva impostazioni e tema', async () => {
    const settings = { id: 'default' as const, idealPct: { essentials: 60, pleasure: 20, savings: 20 }, soundsEnabled: false }
    await db.settings.put(settings)
    localStorage.setItem('kokufin-theme', 'dark')
    await db.transactions.add({ id: 1, date: '2026-10-03', amountCents: 4590, kind: 'expense', categoryId: 'restaurants' })
    const user = await start()
    await goToOctober(user)
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))
    await user.click(screen.getByRole('button', { name: 'Apri le impostazioni' }))
    await user.click(await screen.findByRole('link', { name: 'Backup' }))
    await user.click(await screen.findByRole('button', { name: 'Cancella senza backup' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancella senza backup' }))

    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    expect(await screen.findByText('Movimenti cancellati')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Movimenti' }).getAttribute('aria-selected')).toBe('true')
    expect(await db.transactions.count()).toBe(0)
    expect(await db.settings.toArray()).toEqual([settings])
    expect(localStorage.getItem('kokufin-theme')).toBe('dark')
    localStorage.clear()
  })
})

describe('App: annullare un\'eliminazione', () => {
  const groceries = { date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries', note: 'mercato' } as const

  /** Movimento salvato, app avviata sul mese, movimento eliminato con la conferma. */
  async function startAndDelete() {
    const id = await db.transactions.add({ ...groceries })
    const user = await start()
    await user.click(await screen.findByRole('button', { name: /mercato/ }))
    await user.click(await screen.findByRole('button', { name: 'Elimina' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Elimina' }))
    await screen.findByText('Movimento eliminato')
    await waitFor(() => expect(h1()).toBe('Novembre 2026'))
    await waitFor(() => expect(screen.queryByRole('button', { name: /mercato/ })).toBeNull())
    return { id, user }
  }

  const toastGone = () => waitFor(() => expect(screen.queryByText('Movimento eliminato')).toBeNull())
  const selectedTab = () => screen.getByRole('tab', { selected: true })

  it('"Annulla" rimette il movimento con gli stessi valori e lo stesso id, e il riepilogo si aggiorna', async () => {
    const { id, user } = await startAndDelete()
    expect(await screen.findByText(/^Necessità, 0,00\s€ spesi$/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Annulla eliminazione' }))

    expect(await screen.findByRole('button', { name: /mercato/ })).toBeTruthy()
    expect(await screen.findByText(/^Necessità, 5,00\s€ spesi$/)).toBeTruthy()
    expect(await db.transactions.get(id)).toEqual({ id, ...groceries })
    expect(await screen.findByText('Movimento ripristinato')).toBeTruthy()
    await toastGone()
  })

  it('il toast non scade', async () => {
    const id = await db.transactions.add({ ...groceries })
    const user = await start()
    await user.click(await screen.findByRole('button', { name: /mercato/ }))
    await user.click(await screen.findByRole('button', { name: 'Elimina' }))
    const dialog = await screen.findByRole('dialog')
    // Timer finti solo da qui: prima servono veri a Dexie e user-event. Il toast parte con loro
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    try {
      within(dialog).getByRole('button', { name: 'Elimina' }).click()
      await vi.waitFor(() => expect(screen.getByText('Movimento eliminato')).toBeTruthy())
      // Due passi: la scadenza toglie il toast, e dopo il render sonner lo smonta con un altro timer
      await vi.advanceTimersByTimeAsync(60_000)
      await vi.advanceTimersByTimeAsync(1_000)
      expect(screen.getByText('Movimento eliminato')).toBeTruthy()
    } finally {
      vi.useRealTimers()
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 10, 25))
    }
    expect(await db.transactions.get(id)).toBeUndefined()
  })

  it('la ✕ chiude il toast, l\'eliminazione resta e il focus va alla tab scelta', async () => {
    const { user } = await startAndDelete()
    await user.click(screen.getByRole('button', { name: 'Chiudi il messaggio' }))

    await toastGone()
    expect(document.activeElement).toBe(selectedTab())
    expect(await db.transactions.count()).toBe(0)
  })

  it.each([
    ['cambia mese', 'Vai a ottobre 2026'],
    ['apre un nuovo movimento', 'Aggiungi movimento'],
    ['apre le impostazioni', 'Apri le impostazioni'],
  ])('il toast si chiude quando l\'utente %s', async (_, button) => {
    const { user } = await startAndDelete()
    await user.click(screen.getByRole('button', { name: button }))

    await toastGone()
    expect(await db.transactions.count()).toBe(0)
  })

  it('il toast resta aperto con il cambio di tab', async () => {
    const { user } = await startAndDelete()
    await user.click(screen.getByRole('tab', { name: 'Categorie' }))

    await new Promise((r) => setTimeout(r, 300)) // oltre l'uscita del toast di sonner (200 ms)
    expect(screen.getByText('Movimento eliminato')).toBeTruthy()
  })

  // Il toast sta in fondo al documento: senza il focus, con TalkBack si arriva ad "Annulla" scorrendo tutto l'elenco
  it('dopo l\'eliminazione il focus è su "Annulla", dopo "Annulla" sulla tab scelta', async () => {
    const { user } = await startAndDelete()
    const undo = screen.getByRole('button', { name: 'Annulla eliminazione' })
    await waitFor(() => expect(document.activeElement).toBe(undo))

    await user.click(undo)
    await screen.findByText('Movimento ripristinato')
    expect(document.activeElement).toBe(selectedTab())
  })

  it('se il toast si chiude con il focus dentro, per esempio con uno swipe, il focus va alla tab scelta', async () => {
    await startAndDelete()
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Annulla eliminazione' })))

    toast.dismiss() // lo swipe chiude il toast come dismiss: jsdom non simula il trascinamento
    await toastGone()
    expect(document.activeElement).toBe(selectedTab())
  })

  it('cambiando mese il toast si chiude e il focus resta sulla freccia', async () => {
    const { user } = await startAndDelete()
    const previous = screen.getByRole('button', { name: 'Vai a ottobre 2026' })
    await user.click(previous)

    await toastGone()
    expect(document.activeElement).toBe(previous)
  })

  // Bug trovato con TalkBack: sonner riportava il focus all'elemento che lo aveva prima di entrare nel toast
  it('dopo "Annulla" il focus va alla tab scelta anche se prima era su una riga dell\'elenco', async () => {
    await db.transactions.add({ date: '2026-11-04', amountCents: 900, kind: 'expense', categoryId: 'restaurants' })
    const { user } = await startAndDelete()
    screen.getByRole('button', { name: /Ristoranti/ }).focus() // TalkBack scorre l'elenco fino al toast

    await user.click(screen.getByRole('button', { name: 'Annulla eliminazione' }))
    await screen.findByText('Movimento ripristinato')
    expect(document.activeElement).toBe(selectedTab())
  })

  it('dopo la ✕ il focus va alla tab scelta anche se prima era su una riga dell\'elenco', async () => {
    await db.transactions.add({ date: '2026-11-04', amountCents: 900, kind: 'expense', categoryId: 'restaurants' })
    const { user } = await startAndDelete()
    screen.getByRole('button', { name: /Ristoranti/ }).focus()

    await user.click(screen.getByRole('button', { name: 'Chiudi il messaggio' }))
    await toastGone()
    expect(document.activeElement).toBe(selectedTab())
  })

  it('i pulsanti del toast hanno il testo visibile nel nome e misurano almeno 48 px; nessuna violazione axe', async () => {
    await startAndDelete()
    const undo = screen.getByRole('button', { name: 'Annulla eliminazione' })
    const close = screen.getByRole('button', { name: 'Chiudi il messaggio' })
    expect(undo.textContent).toBe('Annulla')
    expect(undo.className).toMatch(/\bmin-h-12\b.*\bmin-w-12\b/)
    expect(close.className).toMatch(/\bsize-\[48px\]/)
    expect(await axeViolations()).toEqual([])
  })
})
