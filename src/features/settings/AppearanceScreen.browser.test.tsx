// Aspetto e contrasti della pagina "Aspetto" nei due temi, in Chromium (npm run test:screenshots).
// jsdom non disegna e non calcola i colori: i comportamenti sono in AppearanceScreen.test.tsx.
import '@/index.css'
import { cleanup, render } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import IconProvider from '@/components/IconProvider'
import AppearanceScreen from '@/features/settings/AppearanceScreen'
import { setTheme } from '@/lib/theme'

beforeEach(async () => {
  await page.viewport(360, 800)
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('AppearanceScreen, screenshot', () => {
  it.each([
    { theme: 'light', name: 'chiaro' },
    { theme: 'dark', name: 'scuro' },
  ] as const)('tema $name, senza violazioni axe sui contrasti', async ({ theme, name }) => {
    setTheme(theme)
    render(<AppearanceScreen onBack={() => {}} />, { wrapper: IconProvider })
    const { violations } = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })
    expect(violations.map((v) => v.id)).toEqual([])
    await expect(page.getByRole('main')).toMatchScreenshot(name)
  })

  // Spec appearance, scenario "Scelta accessibile"
  it('le frecce della tastiera cambiano il tema', async () => {
    setTheme('light')
    render(<AppearanceScreen onBack={() => {}} />, { wrapper: IconProvider })
    page.getByRole('radio', { name: 'Chiaro' }).element().focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('radio', { name: 'Scuro' })).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
