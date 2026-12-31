// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useRef, useState } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import ConfirmDialog from '@/components/ConfirmDialog'

// jsdom non implementa <dialog>: stub che sposta il focus come il browser
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
    ;(this.querySelector<HTMLElement>('[autofocus]') ?? this.querySelector<HTMLElement>('button'))?.focus()
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})
afterEach(cleanup)

function Harness(props: Partial<ComponentProps<typeof ConfirmDialog>>) {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Apri
      </button>
      <ConfirmDialog
        open={open}
        title="Eliminare?"
        confirmLabel="Elimina"
        onConfirm={async () => {}}
        onClose={() => setOpen(false)}
        returnFocusRef={openerRef}
        {...props}
      />
    </>
  )
}

describe('ConfirmDialog', () => {
  // TalkBack rilegge il dialog a ogni spostamento del focus: uno solo, e mai sull'azione distruttiva
  it('all\'apertura il focus va una volta sola su "Annulla"', async () => {
    render(<Harness />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    focus.mockClear()
    // riapertura pulita per contare solo i focus dell'apertura
    await user.click(screen.getByRole('button', { name: 'Annulla' }))
    focus.mockClear()
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    const dialog = screen.getByRole('dialog', { name: 'Eliminare?' })
    const inDialog = focus.mock.contexts.filter((el) => dialog.contains(el as Node))
    expect(inDialog.map((el) => (el as HTMLElement).textContent)).toEqual(['Annulla'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Annulla' }))
    focus.mockRestore()
  })

  it('la conferma è rossa e, dopo il tocco, disattivata e grigia', async () => {
    render(<Harness />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    const confirm = screen.getByRole('button', { name: 'Elimina' })
    expect(confirm.className).toContain('bg-error')
    expect(confirm.className).toContain('text-on-fill')
    expect(confirm.className).toContain('disabled:bg-text/12')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Annulla' }))
    await user.click(confirm)
    expect((confirm as HTMLButtonElement).disabled).toBe(true)
  })

  it('senza description il dialog non ha una descrizione', async () => {
    render(<Harness />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Apri' }))
    expect(screen.getByRole('dialog').hasAttribute('aria-describedby')).toBe(false)
  })

  it('con description il testo è la descrizione del dialog', async () => {
    render(<Harness description="Non si torna indietro." />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Apri' }))
    const dialog = screen.getByRole('dialog', { name: 'Eliminare?' })
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe('Non si torna indietro.')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Annulla' }))
  })

  it('durante la conferma tutti i pulsanti sono disattivati', async () => {
    const onConfirm = vi.fn(() => new Promise<void>(() => {})) // non finisce mai
    render(<Harness onConfirm={onConfirm} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Apri' }))
    await user.dblClick(screen.getByRole('button', { name: 'Elimina' }))
    const buttons = within(screen.getByRole('dialog')).getAllByRole('button') as HTMLButtonElement[]
    expect(buttons.map((b) => b.disabled)).toEqual([true, true])
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
