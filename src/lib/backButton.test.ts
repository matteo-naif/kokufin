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
  it('con la lista di un select aperta la chiude con Esc, senza tornare indietro', () => {
    const list = document.createElement('div')
    list.setAttribute('role', 'listbox')
    list.setAttribute('data-open', '')
    const option = document.createElement('div')
    option.tabIndex = -1
    list.append(option)
    document.body.append(list)
    option.focus()
    const keys: string[] = []
    document.addEventListener('keydown', (e) => keys.push(e.key), { once: true })
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})

    handleBackButton(true)

    expect(keys).toEqual(['Escape'])
    expect(back).not.toHaveBeenCalled()
    expect(CapacitorApp.exitApp).not.toHaveBeenCalled()
  })

  it('con la lista di un select chiusa ma ancora nel DOM torna indietro', () => {
    // Base UI lascia la lista nel DOM con data-closed dopo averla chiusa
    const list = document.createElement('div')
    list.setAttribute('role', 'listbox')
    list.setAttribute('data-closed', '')
    document.body.append(list)
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})

    handleBackButton(true)

    expect(back).toHaveBeenCalledOnce()
  })

  it('con un dialog o il calendario aperto lo chiude con Esc, senza tornare indietro', () => {
    // I popup di Dialog e Popover di Base UI sono div con role="dialog"
    const popup = document.createElement('div')
    popup.setAttribute('role', 'dialog')
    popup.setAttribute('data-open', '')
    const day = document.createElement('button')
    popup.append(day)
    document.body.append(popup)
    day.focus()
    const keys: string[] = []
    document.addEventListener('keydown', (e) => keys.push(e.key), { once: true })
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})

    handleBackButton(true)
    handleBackButton(false)

    expect(keys).toEqual(['Escape'])
    expect(back).not.toHaveBeenCalled()
    expect(CapacitorApp.exitApp).not.toHaveBeenCalled()
  })

  it('con il calendario di un popover chiuso ma ancora nel DOM torna indietro', () => {
    const popup = document.createElement('div')
    popup.setAttribute('role', 'dialog')
    popup.setAttribute('data-closed', '')
    document.body.append(popup)
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})

    handleBackButton(true)

    expect(back).toHaveBeenCalledOnce()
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
