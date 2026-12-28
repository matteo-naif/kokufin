// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getTheme, initTheme, setTheme } from '@/lib/theme'
import html from '/index.html?raw'

// Capacitor simulato: di default l'app gira nel browser
const native = vi.hoisted(() => ({ isNativePlatform: vi.fn(() => false), setStyle: vi.fn(), setMode: vi.fn() }))
vi.mock('@capacitor/core', async (original) => ({
  ...(await original<typeof import('@capacitor/core')>()),
  Capacitor: { isNativePlatform: native.isNativePlatform },
  SystemBars: { setStyle: native.setStyle },
  registerPlugin: () => ({ set: native.setMode }),
}))

const KEY = 'kokufin-theme'

// jsdom non ha matchMedia: il tema del telefono si cambia con setPhone
let phone: EventTarget & { matches: boolean }
function setPhone(dark: boolean) {
  phone.matches = dark
  phone.dispatchEvent(new Event('change'))
}
const shown = () => document.documentElement.dataset.theme ?? 'light'

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  phone = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => phone)
})
afterEach(() => {
  vi.unstubAllGlobals()
  native.isNativePlatform.mockReturnValue(false)
})

describe('tema', () => {
  it('senza una scelta, o con un valore sconosciuto, vale "system"', () => {
    expect(getTheme()).toBe('system')
    localStorage.setItem(KEY, 'blu')
    expect(getTheme()).toBe('system')
  })

  // Spec appearance, scenario "Prima apertura"
  it('alla prima apertura segue il telefono', () => {
    phone.matches = true
    initTheme()
    expect(shown()).toBe('dark')
  })

  // Spec appearance, scenario "Cambio del telefono"
  it('con "system" segue il telefono anche ad app aperta', () => {
    phone.matches = true
    initTheme()
    setPhone(false)
    expect(shown()).toBe('light')
    setPhone(true)
    expect(shown()).toBe('dark')
  })

  // Spec appearance, scenario "Scelta fissa"
  it('una scelta fissa si applica subito, si salva e non segue il telefono', () => {
    initTheme()
    setTheme('dark')
    expect(shown()).toBe('dark')
    expect(localStorage.getItem(KEY)).toBe('dark')
    expect(getTheme()).toBe('dark')
    setPhone(false)
    expect(shown()).toBe('dark')

    setTheme('light')
    setPhone(true)
    expect(shown()).toBe('light')
    setTheme('system')
    expect(shown()).toBe('dark')
  })

  // Spec appearance, scenario "Barre di sistema"
  it('nell\'app Android imposta il tema dell\'activity e poi lo stile delle barre, anche se cambia il telefono', async () => {
    const calls: string[] = []
    native.isNativePlatform.mockReturnValue(true)
    native.setMode.mockImplementation(async ({ mode }) => void calls.push(mode))
    native.setStyle.mockImplementation(async ({ style }) => void calls.push(style))
    const next = async (act: () => void) => {
      calls.length = 0
      act()
      await vi.waitFor(() => expect(calls).toHaveLength(2))
      return calls
    }
    expect(await next(initTheme)).toEqual(['system', 'LIGHT'])
    expect(await next(() => setTheme('dark'))).toEqual(['dark', 'DARK'])
    expect(await next(() => setTheme('system'))).toEqual(['system', 'LIGHT'])
    expect(await next(() => setPhone(true))).toEqual(['system', 'DARK'])
  })

  // Con "Scuro" la WebView risponde scuro anche con il telefono chiaro, finché l'activity non cambia tema
  it('passando a "Sistema" le barre seguono il tema finale, non quello di prima del cambio', async () => {
    native.isNativePlatform.mockReturnValue(true)
    native.setMode.mockResolvedValue(undefined)
    phone.matches = true
    initTheme()
    setTheme('dark')
    native.setMode.mockImplementationOnce(async () => setPhone(false))
    setTheme('system')
    await vi.waitFor(() => expect(shown()).toBe('light'))
    await new Promise((r) => setTimeout(r))
    expect(native.setStyle).toHaveBeenLastCalledWith({ style: 'LIGHT' })
  })

  // Spec appearance, scenario "Avvio senza lampi": lo script duplica la regola di theme.ts
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]
  it.each([null, 'system', 'light', 'dark', 'blu'].flatMap((saved) => [false, true].map((dark) => ({ saved, dark }))))(
    'lo script di index.html dà lo stesso tema: scelta $saved, telefono scuro $dark',
    ({ saved, dark }) => {
      if (saved) localStorage.setItem(KEY, saved)
      phone.matches = dark
      new Function(script)()
      const fromScript = shown()
      delete document.documentElement.dataset.theme
      initTheme()
      expect(fromScript).toBe(shown())
    },
  )
})
