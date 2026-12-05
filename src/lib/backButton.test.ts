// @vitest-environment jsdom
import { App as CapacitorApp } from '@capacitor/app'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { handleBackButton } from '@/lib/backButton'

vi.mock('@capacitor/app', () => ({ App: { exitApp: vi.fn() } }))

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.mocked(CapacitorApp.exitApp).mockClear()
})

describe('handleBackButton', () => {
  it('con un dialog aperto chiude solo il dialog', () => {
    const dialog = document.createElement('dialog')
    dialog.open = true
    dialog.close = vi.fn()
    document.body.append(dialog)
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})

    handleBackButton(true)
    handleBackButton(false)

    expect(dialog.close).toHaveBeenCalledTimes(2)
    expect(back).not.toHaveBeenCalled()
    expect(CapacitorApp.exitApp).not.toHaveBeenCalled()
  })

  it('senza dialog e con cronologia torna indietro', () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    handleBackButton(true)
    expect(back).toHaveBeenCalledOnce()
    expect(CapacitorApp.exitApp).not.toHaveBeenCalled()
  })

  it('senza dialog e senza cronologia chiude l\'app', () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    handleBackButton(false)
    expect(CapacitorApp.exitApp).toHaveBeenCalledOnce()
    expect(back).not.toHaveBeenCalled()
  })
})
