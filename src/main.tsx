import { App as CapacitorApp } from '@capacitor/app'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import App from '@/App.tsx'
import { handleBackButton } from '@/lib/backButton'
import { initTheme } from '@/lib/theme'

initTheme()

// Tasto Indietro di Android: chiude il dialog aperto, altrimenti torna indietro o chiude l'app (vedi handleBackButton).
// Nel browser non scatta.
CapacitorApp.addListener('backButton', ({ canGoBack }) => handleBackButton(canGoBack))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
