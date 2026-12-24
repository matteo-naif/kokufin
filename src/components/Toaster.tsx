import { Toaster as SonnerToaster } from 'sonner'

/**
 * Contenitore dei toast. Stile senza i default di sonner (testi in px, colori fuori palette):
 * classi Tailwind con i colori semantici e testi in rem. Ogni toast ha testo e icona.
 * sonner annuncia i toast allo screen reader con una regione aria-live="polite".
 */
export default function Toaster({ bottom = '16px' }: { bottom?: string }) {
  return (
    <SonnerToaster
      position="bottom-center"
      // Distanza dal basso: chi usa il Toaster la alza sopra gli elementi fissi della vista.
      // Sotto i 600 px di larghezza sonner usa mobileOffset
      offset={{ bottom }}
      mobileOffset={{ bottom }}
      customAriaLabel="Notifiche"
      // Un toast che copre un pulsante si toglie con uno swipe. Per bottom-center sonner accetterebbe solo il basso
      swipeDirections={['left', 'right', 'bottom']}
      toastOptions={{
        unstyled: true,
        classNames: {
          // flex-wrap: l'azione di ToastActions va su una riga a sé, sotto il testo.
          // Padding e gap in px, come la barra del mese: con il carattere al 200% lasciano spazio al testo.
          // Sillabazione (lang="it") invece dell'overflow-wrap: anywhere di sonner, che spezza le parole a caso
          toast: 'flex w-full flex-wrap items-center gap-[12px] rounded-field border p-[16px] text-base font-semibold',
          content: 'min-w-0 flex-1 hyphens-auto wrap-normal',
          success: 'border-success bg-success-surface text-success',
          error: 'border-error bg-error-surface text-error',
          warning: 'border-warning bg-warning-surface text-warning',
          info: 'border-info bg-info-surface text-info',
        },
      }}
    />
  )
}
