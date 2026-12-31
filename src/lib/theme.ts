import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'

export type Theme = 'system' | 'light' | 'dark'

/** Plugin locale Android (NightModePlugin.java): tema dell'activity, da cui dipendono sfondo delle barre e splash. */
const NightMode = registerPlugin<{ set(options: { mode: Theme }): Promise<void> }>('NightMode')

// In localStorage e non in settings: si legge prima del primo disegno e resta fuori dal backup
const KEY = 'kokufin-theme'

const phoneDark = () => matchMedia('(prefers-color-scheme: dark)')

export function getTheme(): Theme {
  const saved = localStorage.getItem(KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

export function setTheme(theme: Theme) {
  localStorage.setItem(KEY, theme)
  applyTheme()
}

/** Applica il tema all'avvio e ogni volta che il telefono cambia il suo (conta solo con la scelta "Sistema"). */
export function initTheme() {
  applyTheme()
  phoneDark().addEventListener('change', applyTheme)
}

// Stessa regola dello script di index.html, che evita il lampo bianco prima che parta questo modulo
function applyTheme() {
  const theme = getTheme()
  const dark = theme === 'dark' || (theme === 'system' && phoneDark().matches)
  if (dark) document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
  if (Capacitor.isNativePlatform()) applyNative(theme)
}

async function applyNative(mode: Theme) {
  await NightMode.set({ mode })
  // Dopo il cambio, che fa rimettere a SystemBars lo stile di prima. Il tema si rilegge: nell'attesa può essere
  // cambiato, per esempio passando a "Sistema". Dark = icone chiare su fondo scuro
  const dark = document.documentElement.dataset.theme === 'dark'
  await SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
}
