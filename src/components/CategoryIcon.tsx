import { createElement } from 'react'
import { CATEGORY_BUCKET, CATEGORY_ICON } from '@/config/categories'

/** Colore del cerchio: lo stesso del bucket in tutta l'app (spec appearance, "Colore dei bucket"). Verde per le entrate. */
const FILL = { essentials: 'bg-primary', pleasure: 'bg-chart-soft', income: 'bg-success' } as const

interface Props {
  id: string
  /** Diametro del cerchio in px: 36 nell'elenco movimenti, 44 in Categorie, 32 nel menu del form. */
  size: 32 | 36 | 44
}

/**
 * Icona della categoria in un cerchio con il colore del bucket. Decorativa (aria-hidden da IconProvider):
 * il nome della categoria resta scritto, e il bucket è scritto dove serve.
 * Con un id sconosciuto non mostra nulla, così un movimento con una categoria tolta non blocca la vista.
 */
export default function CategoryIcon({ id, size }: Props) {
  const icon = CATEGORY_ICON.get(id)
  if (!icon) return null
  return (
    // Misura in rem, come l'icona (1.25rem): con il carattere ingrandito il cerchio cresce insieme all'icona
    <span
      aria-hidden="true"
      data-category-icon
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
      className={`flex shrink-0 items-center justify-center rounded-full text-on-fill ${FILL[CATEGORY_BUCKET.get(id) ?? 'income']}`}
    >
      {/* createElement e non <Icon />: l'icona viene da una mappa statica, non è un componente creato nel render */}
      {createElement(icon)}
    </span>
  )
}
