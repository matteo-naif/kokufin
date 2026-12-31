import { App as CapacitorApp } from '@capacitor/app'

/**
 * Tasto Indietro di Android: senza listener il plugin torna indietro nella WebView ma non chiude mai l'app.
 * Prima di tutto chiude la lista di un select, il calendario o il dialog aperto, come Esc.
 * Altrimenti torna indietro nella cronologia; dal mese (nessuna cronologia) chiude l'app, come in ogni app Android.
 */
export function handleBackButton(canGoBack: boolean) {
  // Liste, calendario e dialog sono popup di Base UI, che gestisce Esc. Dopo la prima apertura Base UI può
  // lasciarli nel DOM con data-closed: conta solo quello aperto (data-open)
  if (document.querySelector('[role="listbox"][data-open], [role="dialog"][data-open]')) {
    ;(document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    return
  }
  if (canGoBack) history.back()
  else CapacitorApp.exitApp()
}
