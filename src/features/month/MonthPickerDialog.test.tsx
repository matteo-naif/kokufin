// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import { db, type Transaction } from '@/data/db'
import MonthPickerDialog from '@/features/month/MonthPickerDialog'
import { axeViolations } from '@/lib/axe'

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
afterEach(cleanup)

beforeAll(() => {
  // Solo Date: timer veri per Dexie e user-event. Oggi è il 25 novembre 2026: agosto è chiuso
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 25))
})
afterAll(() => vi.useRealTimers())
beforeEach(() => db.transactions.clear())

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

function add(date: string, euros: number, categoryId: string, kind: Transaction['kind'] = 'expense') {
  return db.transactions.add({ date, amountCents: Math.round(euros * 100), kind, categoryId })
}

// Apertura e mese mostrato vivono nel genitore, come in MonthScreen
function Harness({ onSelect, pct = PCT }: { onSelect: (month: string) => void; pct?: Record<Bucket, number> }) {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Apri
      </button>
      <MonthPickerDialog
        open={open}
        month="2026-11"
        pct={pct}
        onSelect={onSelect}
        onClose={() => setOpen(false)}
        returnFocusRef={openerRef}
      />
    </>
  )
}

async function setup(pct = PCT) {
  const onSelect = vi.fn()
  render(<Harness onSelect={onSelect} pct={pct} />, { wrapper: IconProvider })
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Apri' }))
  return { user, onSelect, dialog: () => screen.getByRole('dialog', { name: 'Vai al mese' }) }
}

const months = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByRole('button')
    .filter((b) => /^\p{Lu}\p{Ll}+ \d{4}\b/u.test(b.getAttribute('aria-label') ?? ''))

// formatCents separa importo e simbolo con uno spazio non separabile
const nbsp = (s: string) => s.replaceAll(' €', '\u00a0€')

/** Cella del mese dopo l'arrivo dei dati: il nome si allunga con lo stato del mese. */
async function cell(label: string) {
  return vi.waitFor(() => screen.getByRole('button', { name: new RegExp(`^${label}[:,]`) }))
}

/** Tratto della barra, con posizione e larghezza in percentuale delle entrate. */
function segment(button: HTMLElement, name: 'essentials' | 'pleasure' | 'over') {
  const el = button.querySelector<HTMLElement>(`[data-segment="${name}"]`)
  return el && { left: el.style.left, width: el.style.width }
}

describe('MonthPickerDialog', () => {
  it('si apre sull\'anno del mese mostrato, con i 12 mesi e il mese mostrato evidenziato', async () => {
    const { dialog } = await setup()
    expect(within(dialog()).getByText('2026')).toBeTruthy()
    const all = months(dialog())
    expect(all.map((b) => b.textContent)).toEqual(['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'])
    expect(all.map((b) => b.getAttribute('aria-label'))[2]).toMatch(/^Marzo 2026\b/)
    expect(all.filter((b) => b.getAttribute('aria-current') === 'true').map((b) => b.textContent)).toEqual(['nov'])
  })

  it('il focus entra sul mese evidenziato', async () => {
    await setup()
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Novembre 2026\b/)
  })

  it('le frecce cambiano anno con un nome con il verbo, senza scegliere e senza evidenziare', async () => {
    const { user, onSelect, dialog } = await setup()
    await user.click(within(dialog()).getByRole('button', { name: 'Mostra il 2025' }))
    expect(within(dialog()).getByText('2025', { selector: 'p:not([aria-live])' })).toBeTruthy()
    expect(onSelect).not.toHaveBeenCalled()
    expect(months(dialog()).some((b) => b.hasAttribute('aria-current'))).toBe(false)
    expect(within(dialog()).getByRole('button', { name: 'Mostra il 2024' })).toBeTruthy()
    expect(within(dialog()).getByRole('button', { name: 'Mostra il 2026' })).toBeTruthy()
  })

  it('l\'anno è annunciato quando cambia con le frecce, non all\'apertura', async () => {
    const { user, dialog } = await setup()
    const live = () => dialog().querySelector('[aria-live="polite"]')!
    expect(live().textContent).toBe('')
    expect(within(dialog()).getByText('2026').closest('[aria-live]')).toBeNull()
    await user.click(within(dialog()).getByRole('button', { name: 'Mostra il 2025' }))
    expect(live().textContent).toBe('2025')
    await user.click(within(dialog()).getByRole('button', { name: 'Annulla' }))
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    expect(live().textContent).toBe('')
  })

  it('il focus si sposta una volta sola, con autofocus su un solo mese', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    const { dialog } = await setup()
    // focus del pulsante Apri (click) escluso: conta solo dentro il dialog
    expect(focus.mock.contexts.filter((el) => dialog().contains(el as Node))).toHaveLength(1)
    expect(dialog().querySelectorAll('[autofocus]')).toHaveLength(1)
    focus.mockRestore()
  })

  it('il tocco su un mese lo sceglie, chiude e riporta il focus', async () => {
    const { user, onSelect } = await setup()
    await user.click(screen.getByRole('button', { name: 'Mostra il 2025' }))
    await user.click(screen.getByRole('button', { name: /^Giugno 2025\b/ }))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('2025-06')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Apri' }))
  })

  it('"Annulla" chiude senza scegliere e riporta il focus', async () => {
    const { user, onSelect, dialog } = await setup()
    await user.click(within(dialog()).getByRole('button', { name: 'Annulla' }))
    expect(onSelect).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Apri' }))
  })

  // Esc e tasto Indietro chiudono il dialog nativo con close(): lo stub lo riproduce
  it('la chiusura nativa (Esc, Indietro) non sceglie nessun mese', async () => {
    const { onSelect, dialog } = await setup()
    ;(dialog() as HTMLDialogElement).close()
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('riaperto dopo un cambio di anno torna all\'anno del mese mostrato', async () => {
    const { user, dialog } = await setup()
    await user.click(within(dialog()).getByRole('button', { name: 'Mostra il 2025' }))
    await user.click(within(dialog()).getByRole('button', { name: 'Annulla' }))
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    expect(within(dialog()).getByText('2026')).toBeTruthy()
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Novembre 2026\b/)
  })

  it('nessuna violazione axe', async () => {
    const { dialog } = await setup()
    expect(await axeViolations(dialog())).toEqual([])
  })
})

describe('MonthPickerDialog, mini-grafici', () => {
  it('mese entro i budget: Necessità e Desideri lunghi quanto le spese, il resto vuoto, senza avviso', async () => {
    await add('2026-05-01', 1000, 'salary', 'income')
    await add('2026-05-10', 400, 'housing')
    await add('2026-05-12', 200, 'restaurants')
    await setup()
    const may = await cell('Maggio 2026')
    expect(segment(may, 'essentials')).toEqual({ left: '0%', width: '40%' })
    expect(segment(may, 'pleasure')).toEqual({ left: '40%', width: '20%' })
    expect(segment(may, 'over')).toBeNull()
    expect(may.querySelector('[data-alert]')).toBeNull()
  })

  it('risparmio intaccato: tratto a righe dall\'80% al 90% e icona di avviso', async () => {
    await add('2026-04-01', 1000, 'salary', 'income')
    await add('2026-04-10', 500, 'housing')
    await add('2026-04-12', 400, 'restaurants')
    await setup()
    const april = await cell('Aprile 2026')
    expect(segment(april, 'essentials')).toEqual({ left: '0%', width: '50%' })
    expect(segment(april, 'pleasure')).toEqual({ left: '50%', width: '30%' })
    expect(segment(april, 'over')).toEqual({ left: '80%', width: '10%' })
    expect(april.querySelector('[data-alert]')).not.toBeNull()
  })

  it('budget superato senza intaccare il risparmio: icona di avviso, niente righe', async () => {
    await add('2026-06-01', 1000, 'salary', 'income')
    await add('2026-06-10', 300, 'housing')
    await add('2026-06-12', 40, 'restaurants')
    await setup({ essentials: 70, pleasure: 0, savings: 30 })
    const june = await cell('Giugno 2026')
    expect(segment(june, 'over')).toBeNull()
    expect(june.querySelector('[data-alert]')).not.toBeNull()
  })

  it('mese con movimenti ma senza entrate: "nessuna entrata" e nessuna barra', async () => {
    await add('2026-07-10', 50, 'housing')
    await setup()
    const july = await cell('Luglio 2026')
    expect(july.getAttribute('aria-label')).toBe('Luglio 2026, nessuna entrata')
    expect(july.textContent).toBe('lugnessuna entrata')
    expect(july.querySelector('[data-bar]')).toBeNull()
  })

  it('mese vuoto: solo il nome, e lo screen reader sente "nessun movimento"', async () => {
    await setup()
    const march = await cell('Marzo 2026')
    expect(march.getAttribute('aria-label')).toBe('Marzo 2026, nessun movimento')
    expect(march.textContent).toBe('mar')
  })

  it('la cella dice mese, anno e stato dei tre bucket con le parole del riepilogo; la barra è nascosta', async () => {
    await add('2026-08-01', 1850, 'salary', 'income')
    await add('2026-08-10', 765, 'housing')
    await add('2026-08-12', 778, 'restaurants')
    await setup()
    const august = await cell('Agosto 2026')
    expect(august.getAttribute('aria-label')).toBe(
      nbsp('Agosto 2026: Necessità, 160,00 € non spesi; Desideri, 223,00 € oltre il budget; Risparmio, mancano 63,00 €'),
    )
    expect(august.querySelector('[data-bar]')!.getAttribute('aria-hidden')).toBe('true')
  })

  it('a mese aperto il resto è "da spendere", e il Risparmio sopra l\'obiettivo ha il "+"', async () => {
    await add('2026-11-01', 1000, 'salary', 'income')
    await add('2026-11-10', 400, 'housing')
    await setup()
    expect((await cell('Novembre 2026')).getAttribute('aria-label')).toBe(
      nbsp("Novembre 2026: Necessità, 100,00 € da spendere; Desideri, 300,00 € da spendere; Risparmio, +400,00 € sull'obiettivo"),
    )
  })

  it('il cambio di anno mostra i dati dell\'anno nuovo', async () => {
    await add('2025-03-01', 1000, 'salary', 'income')
    const { user, dialog } = await setup()
    expect((await cell('Marzo 2026')).querySelector('[data-bar]')).toBeNull()
    await user.click(within(dialog()).getByRole('button', { name: 'Mostra il 2025' }))
    expect((await cell('Marzo 2025')).querySelector('[data-bar]')).not.toBeNull()
  })

  it('sotto la griglia la legenda dice l\'ordine dei tratti, con i loro colori', async () => {
    const { dialog } = await setup()
    const legend = within(dialog()).getByText('Nella barra, da sinistra a destra:').parentElement!
    const items = within(legend).getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual(['Necessità', 'Desideri', 'Risparmio'])
    expect(items.map((li) => li.querySelector('[data-swatch]')!.className)).toEqual([
      expect.stringContaining('bg-primary'),
      expect.stringContaining('bg-chart-soft'),
      expect.stringContaining('border-border'),
    ])
  })

  it('nessuna violazione axe con barre, avvisi e mesi senza entrate', async () => {
    await add('2026-04-01', 1000, 'salary', 'income')
    await add('2026-04-10', 500, 'housing')
    await add('2026-04-12', 400, 'restaurants')
    await add('2026-07-10', 50, 'housing')
    await add('2026-11-01', 1000, 'salary', 'income')
    const { dialog } = await setup()
    await cell('Aprile 2026')
    expect(await axeViolations(dialog())).toEqual([])
  })
})
