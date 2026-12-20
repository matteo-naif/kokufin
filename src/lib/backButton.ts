import { App as CapacitorApp } from '@capacitor/app'

/**
 * Tasto Indietro di Android: senza listener il plugin torna indietro nella WebView ma non chiude mai l'app.
 * Prima di tutto chiude la lista aperta di un select o il calendario aperto, come Esc, poi il dialog aperto, come "Annulla".
 * Altrimenti torna indietro nella cronologia; dal mese (nessuna cronologia) chiude l'app, come in ogni app Android.
 */
export function handleBackButton(canGoBack: boolean) {
  // La lista di un select e il popup di un popover Base UI (role="dialog" su un div) non sono un <dialog>:
  // si chiudono con Esc, che Base UI gestisce. Dopo la prima apertura Base UI li lascia nel DOM con data-closed:
  // conta solo quello aperto (data-open). Il <dialog> nativo aperto ha l'attributo open, non data-open
  if (document.querySelector('[role="listbox"][data-open], [role="dialog"][data-open]')) {
    ;(document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    return
  }
  const dialog = document.querySelector('dialog[open]')
  if (dialog instanceof HTMLDialogElement) dialog.close()
  else if (canGoBack) history.back()
  else CapacitorApp.exitApp()
}
