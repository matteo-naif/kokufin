import { App as CapacitorApp } from '@capacitor/app'

/**
 * Tasto Indietro di Android: senza listener il plugin torna indietro nella WebView ma non chiude mai l'app.
 * Prima di tutto chiude il dialog aperto, come "Annulla". Altrimenti torna indietro nella cronologia;
 * dal mese (nessuna cronologia) chiude l'app, come in ogni app Android.
 */
export function handleBackButton(canGoBack: boolean) {
  const dialog = document.querySelector('dialog[open]')
  if (dialog instanceof HTMLDialogElement) dialog.close()
  else if (canGoBack) history.back()
  else CapacitorApp.exitApp()
}
