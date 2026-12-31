import { type RefObject, useRef, useState } from 'react'
import ModalDialog from '@/components/ModalDialog'
import { destructiveButtonClass, secondaryButtonClass } from '@/components/styles'

interface Props {
  open: boolean
  title: string
  /** Testo sotto il titolo, letto dallo screen reader come descrizione del dialog. */
  description?: string
  confirmLabel: string
  /**
   * I pulsanti restano disattivati dopo il tocco: al termine il genitore cambia vista o chiude il dialog.
   * Si riattivano se la promessa fallisce o se il dialog si chiude.
   */
  onConfirm: () => Promise<void>
  onClose: () => void
  /** Elemento che riceve di nuovo il focus alla chiusura. */
  returnFocusRef: RefObject<HTMLElement | null>
}

/**
 * Conferma modale di un'azione distruttiva: il pulsante di conferma è sempre rosso.
 * Per una conferma non distruttiva servirà un parametro, oggi non ce ne sono.
 * Il focus entra su "Annulla", resta nel dialog finché è aperto e torna su returnFocusRef alla chiusura.
 */
export default function ConfirmDialog({ confirmLabel, onConfirm, ...dialog }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  return (
    <ModalDialog {...dialog} initialFocus={() => cancelRef.current}>
      <Actions confirmLabel={confirmLabel} onConfirm={onConfirm} onCancel={dialog.onClose} cancelRef={cancelRef} />
    </ModalDialog>
  )
}

interface ActionsProps extends Pick<Props, 'confirmLabel' | 'onConfirm'> {
  onCancel: () => void
  cancelRef: RefObject<HTMLButtonElement | null>
}

// Componente a parte: si smonta alla chiusura del dialog, quindi alla riapertura i pulsanti sono attivi
function Actions({ confirmLabel, onConfirm, onCancel, cancelRef }: ActionsProps) {
  // Conferma in corso: un doppio tocco non esegue l'azione due volte
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
    } catch (e) {
      setBusy(false)
      throw e
    }
  }

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button type="button" onClick={confirm} disabled={busy} className={destructiveButtonClass}>
        {confirmLabel}
      </button>
      <button ref={cancelRef} type="button" onClick={onCancel} disabled={busy} className={secondaryButtonClass}>
        Annulla
      </button>
    </div>
  )
}
