import { App as CapacitorApp } from '@capacitor/app'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import App from '@/App.tsx'

// Tasto Indietro di Android: senza listener il plugin torna indietro nella WebView ma non chiude mai l'app.
// Dal mese (nessuna cronologia) Indietro chiude l'app, come in ogni app Android. Nel browser non scatta.
CapacitorApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : CapacitorApp.exitApp()))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
