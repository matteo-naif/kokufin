// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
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

// Apertura e mese mostrato vivono nel genitore, come in MonthScreen
function Harness({ onSelect }: { onSelect: (month: string) => void }) {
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
        onSelect={onSelect}
        onClose={() => setOpen(false)}
        returnFocusRef={openerRef}
      />
    </>
  )
}

async function setup() {
  const onSelect = vi.fn()
  render(<Harness onSelect={onSelect} />, { wrapper: IconProvider })
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Apri' }))
  return { user, onSelect, dialog: () => screen.getByRole('dialog', { name: 'Vai al mese' }) }
}

const months = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByRole('button')
    .filter((b) => /^\p{Lu}\p{Ll}+ \d{4}$/u.test(b.getAttribute('aria-label') ?? ''))

describe('MonthPickerDialog', () => {
  it('si apre sull\'anno del mese mostrato, con i 12 mesi e il mese mostrato evidenziato', async () => {
    const { dialog } = await setup()
    expect(within(dialog()).getByText('2026')).toBeTruthy()
    const all = months(dialog())
    expect(all.map((b) => b.textContent)).toEqual(['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'])
    expect(all.map((b) => b.getAttribute('aria-label'))[2]).toBe('Marzo 2026')
    expect(all.filter((b) => b.getAttribute('aria-current') === 'true').map((b) => b.textContent)).toEqual(['nov'])
  })

  it('il focus entra sul mese evidenziato', async () => {
    await setup()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Novembre 2026')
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
    await user.click(screen.getByRole('button', { name: 'Giugno 2025' }))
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
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Novembre 2026')
  })

  it('nessuna violazione axe', async () => {
    const { dialog } = await setup()
    expect(await axeViolations(dialog())).toEqual([])
  })
})
