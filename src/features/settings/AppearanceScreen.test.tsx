// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import AppearanceScreen from '@/features/settings/AppearanceScreen'
import { axeViolations } from '@/lib/axe'

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  // jsdom non ha matchMedia: telefono sul tema chiaro
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function setup() {
  const onBack = vi.fn()
  render(<AppearanceScreen onBack={onBack} />, { wrapper: IconProvider })
  return { user: userEvent.setup(), onBack }
}

const radio = (name: RegExp) => screen.getByRole<HTMLInputElement>('radio', { name })

describe('AppearanceScreen', () => {
  // Il contrasto nei due temi si misura in AppearanceScreen.browser.test.tsx
  it('nessuna violazione axe', async () => {
    setup()
    expect(await axeViolations()).toEqual([])
  })

  // Spec appearance, scenario "Scelta accessibile"
  it('ha il gruppo "Tema" con tre pulsanti di opzione, e Sistema scelto', () => {
    setup()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Aspetto')
    const radios = within(screen.getByRole('group', { name: 'Tema' })).getAllByRole<HTMLInputElement>('radio')
    expect(radios.map((r) => r.value)).toEqual(['system', 'light', 'dark'])
    expect(radio(/^Sistema/).checked).toBe(true)
    // Un solo gruppo nativo: le frecce della tastiera le gestisce il browser
    expect(new Set(radios.map((r) => r.name)).size).toBe(1)
  })

  it('la scelta si applica al tocco e resta alla riapertura', async () => {
    const { user } = setup()
    await user.click(screen.getByText('Scuro'))
    expect(document.documentElement.dataset.theme).toBe('dark')
    cleanup()
    setup()
    expect(radio(/^Scuro/).checked).toBe(true)
    await user.click(screen.getByText('Chiaro'))
    expect(document.documentElement.dataset.theme).toBeUndefined()
  })

  it('la freccia Indietro torna indietro', async () => {
    const { user, onBack } = setup()
    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    expect(onBack).toHaveBeenCalled()
  })
})
