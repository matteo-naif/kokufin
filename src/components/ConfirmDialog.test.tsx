// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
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

function Harness() {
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
})
