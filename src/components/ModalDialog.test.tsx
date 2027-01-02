// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ModalDialog from '@/components/ModalDialog'
import { axeViolations } from '@/lib/axe'
import { handleBackButton } from '@/lib/backButton'

vi.mock('@capacitor/app', () => ({ App: { exitApp: vi.fn() } }))

afterEach(cleanup)

function Harness() {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  return (
    <main>
      <h1>Pagina</h1>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Apri
      </button>
      <ModalDialog
        open={open}
        title="Eliminare?"
        description="Non si torna indietro."
        onClose={() => setOpen(false)}
        initialFocus={() => cancelRef.current}
        returnFocusRef={openerRef}
      >
        <button type="button">Elimina</button>
        <button ref={cancelRef} type="button" onClick={() => setOpen(false)}>
          Annulla
        </button>
      </ModalDialog>
    </main>
  )
}

async function setup() {
  render(<Harness />)
  const user = userEvent.setup()
  const opener = screen.getByRole('button', { name: 'Apri' })
  await user.click(opener)
  return { user, opener }
}

describe('ModalDialog', () => {
  // TalkBack legge il dialog quando compare con il ruolo e quando il focus ci entra: devono coincidere
  it('compare senza ruolo e senza focus, poi li riceve insieme, con un solo spostamento del focus', async () => {
    const focused: string[] = []
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('[data-open]')) focused.push(`${el.textContent}, ruolo ${el.closest('[role]')?.getAttribute('role')}`)
    }
    document.addEventListener('focusin', onFocus)
    await setup()
    expect(screen.getByText('Eliminare?')).toBeTruthy()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(focused).toEqual([])
    await screen.findByRole('dialog', { name: 'Eliminare?' })
    await vi.waitFor(() => expect(focused).toEqual(['Annulla, ruolo dialog']))
    document.removeEventListener('focusin', onFocus)
  })

  it('ogni apertura riparte senza ruolo', async () => {
    const { user, opener } = await setup()
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: 'Annulla' }))
    await user.click(opener)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(await screen.findByRole('dialog')).toBeTruthy()
  })

  it('il focus resta nel dialog con Tab', async () => {
    const { user } = await setup()
    const dialog = await screen.findByRole('dialog')
    for (let i = 0; i < 4; i++) {
      await user.tab()
      await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    }
  })

  it.each([
    ['Esc', (user: ReturnType<typeof userEvent.setup>) => user.keyboard('{Escape}')],
    ['il tasto Indietro di Android', async () => handleBackButton(true)],
  ])('%s lo chiude e riporta il focus', async (_, close) => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    const { user, opener } = await setup()
    await screen.findByRole('dialog')
    await close(user)
    await vi.waitFor(() => expect(screen.queryByText('Eliminare?')).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(opener))
    expect(back).not.toHaveBeenCalled()
    back.mockRestore()
  })

  it('nessuna violazione axe', async () => {
    await setup()
    await screen.findByRole('dialog')
    expect(await axeViolations()).toEqual([])
  })
})
