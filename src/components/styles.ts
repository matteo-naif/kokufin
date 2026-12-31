// Classi condivise tra i componenti: bersagli di tocco di almeno 44 px (min-h-11)
// aria-invalid: bordo nel colore Errore sul campo non valido (Field imposta già l'attributo)
export const inputClass = 'min-h-11 w-full rounded-field border border-border bg-bg px-3 text-text aria-invalid:border-error'
const buttonClass = 'min-h-11 rounded-full px-4 font-semibold'
// Pulsante disattivato come in Material 3, con il colore del testo al posto di on-surface:
// grigio e senza il colore dell'azione (anche il rosso sparisce)
const filledDisabledClass = 'disabled:bg-text/12 disabled:text-text/38'
const outlineDisabledClass = 'disabled:border-text/12 disabled:text-text/38'
export const primaryButtonClass = `${buttonClass} bg-primary text-on-fill ${filledDisabledClass}`
export const secondaryButtonClass = `${buttonClass} border border-border ${outlineDisabledClass}`
// Azioni distruttive: rosso Errore (8,31:1 su bianco e con il testo sui fondi pieni)
export const destructiveButtonClass = `${buttonClass} bg-error text-on-fill ${filledDisabledClass}`
export const destructiveOutlineButtonClass = `${buttonClass} inline-flex items-center gap-2 border border-error text-error ${outlineDisabledClass}`
// Dialog modali: larghi al massimo 24rem, con 24 px liberi per lato sugli schermi stretti.
// Margine e padding in px: con il carattere ingrandito lo spazio resta al contenuto
export const dialogClass =
  'fixed inset-0 z-30 m-auto h-fit max-h-[calc(100%-48px)] w-fit max-w-[min(24rem,calc(100%-48px))] overflow-y-auto rounded-dialog bg-dialog p-[24px] text-text'
// Velo dietro i dialog, sopra la barra del mese (z-20)
export const scrimClass = 'fixed inset-0 z-30 bg-scrim'
