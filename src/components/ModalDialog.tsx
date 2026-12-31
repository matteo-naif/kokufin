import { Dialog } from '@base-ui/react/dialog'
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react'
import { dialogClass, scrimClass } from '@/components/styles'

interface Props {
  open: boolean
  title: string
  /** Testo sotto il titolo, letto dallo screen reader come descrizione del dialog. */
  description?: string
  onClose: () => void
  /** Elemento che riceve il focus all'apertura. */
  initialFocus: () => HTMLElement | null
  /** Elemento che riceve di nuovo il focus alla chiusura. */
  returnFocusRef: RefObject<HTMLElement | null>
  className?: string
  children: ReactNode
}

// Tempo perché la WebView comunichi ad Android il riquadro ancora senza ruolo.
// Provato con TalkBack: bastano 50 ms, il resto è margine per i telefoni lenti
const ANNOUNCE_DELAY = 150

/**
 * Dialog modale. Si chiude con i suoi pulsanti, con Esc e con Indietro, non toccando il velo.
 *
 * Su Android la WebView annuncia un dialog quando compare e di nuovo quando il focus ci entra, e TalkBack
 * lo legge due volte. Qui il riquadro compare senza ruolo; poco dopo riceve insieme ruolo e focus,
 * così l'annuncio è uno solo. Con <dialog> non si può: showModal sposta subito il focus.
 */
export default function ModalDialog({ open, onClose, ...popup }: Props) {
  return (
    <Dialog.Root
      open={open}
      disablePointerDismissal
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={scrimClass} />
        <Popup {...popup} />
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// Componente a parte: il Portal lo smonta alla chiusura, quindi ogni apertura riparte senza ruolo
function Popup({
  title,
  description,
  initialFocus,
  returnFocusRef,
  className = '',
  children,
}: Omit<Props, 'open' | 'onClose'>) {
  const [announced, setAnnounced] = useState(false)
  const initialFocusRef = useRef(initialFocus)

  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(true), ANNOUNCE_DELAY)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (announced) initialFocusRef.current()?.focus()
  }, [announced])

  return (
    <Dialog.Popup
      role={announced ? 'dialog' : undefined}
      initialFocus={false}
      finalFocus={returnFocusRef}
      className={`${dialogClass} ${className}`}
    >
      <Dialog.Title className="text-xl font-bold">{title}</Dialog.Title>
      {description && <Dialog.Description className="mt-2">{description}</Dialog.Description>}
      {children}
    </Dialog.Popup>
  )
}
