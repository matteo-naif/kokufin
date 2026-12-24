import type { CSSProperties } from 'react'

/** Oltre il budget: righe diagonali rosse, così lo stato non dipende dal solo colore. Nel riepilogo e in "Vai al mese". */
export const STRIPES: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(45deg, var(--color-bar-negative) 0 5px, var(--color-bar-stripe) 5px 7px)',
}
