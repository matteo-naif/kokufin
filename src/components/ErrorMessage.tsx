import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface Props {
  id: string // per aria-describedby del campo o del gruppo
  children: ReactNode
}

/**
 * Errore di validazione accanto al campo: riquadro con i colori semantici Errore, come i toast di errore.
 * Testo e icona, mai solo colore. role="alert": lo screen reader lo annuncia appena compare.
 * WarningCircleIcon e non WarningIcon, riservata allo sforamento di un bucket.
 */
export default function ErrorMessage({ id, children }: Props) {
  return (
    <p id={id} role="alert" className="flex items-start gap-2 rounded-field border border-error bg-error-surface p-3 text-error">
      {/* L'icona resta sulla prima riga quando il testo va a capo */}
      <WarningCircleIcon className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
