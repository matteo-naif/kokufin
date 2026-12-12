import { createElement } from 'react'
import { CATEGORY_ICON } from '@/config/categories'

/**
 * Icona della categoria, decorativa (aria-hidden da IconProvider): il nome della categoria resta scritto.
 * Con un id sconosciuto non mostra nulla, così un movimento con una categoria tolta non blocca la vista.
 */
export default function CategoryIcon({ id }: { id: string }) {
  // createElement e non <Icon />: l'icona viene da una mappa statica, non è un componente creato nel render
  const icon = CATEGORY_ICON.get(id)
  return icon ? createElement(icon, { className: 'shrink-0' }) : null
}
