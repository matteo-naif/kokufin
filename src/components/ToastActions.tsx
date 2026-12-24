import { XIcon } from '@phosphor-icons/react'
import type { FocusEvent } from 'react'

interface Props {
  label: string // testo visibile dell'azione
  name: string // nome accessibile dell'azione: contiene il testo visibile (WCAG 2.5.3)
  onAction: () => void
  onClose: () => void
}

// shrink-0: "Annulla" non va a capo dentro la parola (sonner mette overflow-wrap: anywhere sul toast)
const buttonClass = 'flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-full px-3 font-semibold'

// sonner salva l'elemento che aveva il focus prima di entrare nel toast e ce lo riporta quando il focus esce:
// con TalkBack era una riga dell'elenco, e spostava il focus dalla tab scelta dove lo mette App.
// Fermato qui, l'evento non arriva al contenitore di sonner
const keepFocus = (e: FocusEvent) => e.stopPropagation()
// Focus sull'azione all'apertura. Funzione fissa: un ref scritto nel JSX ripartirebbe a ogni render
const focusOnMount = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true })

/**
 * Azione e chiusura di un toast che non scade, da passare come `action` a sonner. All'apertura il focus va
 * sull'azione: chi mostra il toast lo fa subito dopo un'azione dell'utente, di cui il toast è il seguito.
 * Come una notifica Android: la ✕ in alto a destra, sulla riga del testo, e l'azione sotto il testo,
 * allineata a lui. Accanto al testo tutti e due i pulsanti lo stringerebbero fino a spezzarlo
 * lettera per lettera a 320 px o con il carattere grande.
 * Un frammento: sonner mette i pulsanti direttamente nel toast, che con flex-wrap li dispone su due righe.
 * Pulsanti propri, e non `closeButton` di sonner, che metterebbe la ✕ prima del testo nel DOM:
 * l'ordine del focus resta quello visivo (testo, ✕, azione).
 * Finché il toast è aperto `--toast-space` vale la sua altezza: fondo della pagina e scroll-padding-bottom
 * crescono di tanto, così il toast non copre l'ultima riga. Misura presa all'apertura.
 */
export default function ToastActions({ label, name, onAction, onClose }: Props) {
  return (
    <>
      {/* 48 px in px, non in rem, come i pulsanti della barra del mese: con il carattere al 200% la ✕
          non toglie spazio al testo. Margini negativi: l'area da 48 px resta, ma la riga è alta quanto il testo
          e la ✕ va nell'angolo */}
      <button
        type="button"
        aria-label="Chiudi il messaggio"
        onClick={onClose}
        onFocus={keepFocus}
        className="-my-[12px] -mr-[12px] flex size-[48px] shrink-0 items-center justify-center rounded-full"
      >
        <XIcon />
      </button>
      <div
        ref={(el) => {
          const toast = el?.closest<HTMLElement>('[data-sonner-toast]')
          if (!toast) return
          document.documentElement.style.setProperty('--toast-space', `${toast.offsetHeight}px`)
          return () => {
            document.documentElement.style.removeProperty('--toast-space')
          }
        }}
        // basis-full: riga a sé. "Annulla" comincia dove comincia il testo: 20 px dell'icona di sonner più
        // i 12 px di gap del toast, meno il px-3 del pulsante. -mb-[12px]: il toast non si allunga per lo spazio sotto
        className="-mb-[12px] flex basis-full pl-[calc(32px-0.75rem)]"
      >
        <button type="button" aria-label={name} ref={focusOnMount} onClick={onAction} onFocus={keepFocus} className={`${buttonClass} -mt-[8px] underline`}>
          {label}
        </button>
      </div>
    </>
  )
}
