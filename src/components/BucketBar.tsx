import type { CSSProperties } from 'react'

export interface BarSegment {
  id: string
  /** Frazione della barra, da 0 a 1; i tratti si affiancano nell'ordine dato. */
  width: number
  className: string
  style?: CSSProperties
}

/** Fondo su cui sta la barra: il vuoto e lo stacco tra i tratti hanno il suo colore. */
type Surface = 'bg' | 'dialog'

const SURFACE: Record<Surface, { fill: string; gap: string }> = {
  bg: { fill: 'bg-bg', gap: 'border-bg' },
  dialog: { fill: 'bg-dialog', gap: 'border-dialog' },
}

const percent = (fraction: number) => `${+(fraction * 100).toFixed(4)}%`

/**
 * Barra a tratti, a pillola con il bordo, nascosta alle tecnologie assistive: chi la usa scrive i valori in testo.
 * 2 px del colore di fondo separano i tratti: affiancati, Necessità e Desideri non arrivano a 3:1
 * (WCAG 1.4.11), così ogni tratto confina con il fondo. Il resto della barra resta vuoto.
 */
export default function BucketBar({ segments, surface, className }: { segments: BarSegment[]; surface: Surface; className: string }) {
  const starts = segments.map((_, i) => segments.slice(0, i).reduce((sum, s) => sum + s.width, 0))
  return (
    <span
      data-bar
      aria-hidden="true"
      className={`relative block w-full overflow-hidden rounded-full border border-border ${SURFACE[surface].fill} ${className}`}
    >
      {segments.map(
        (s, i) =>
          s.width > 0 && (
            <span
              key={s.id}
              data-segment={s.id}
              className={`absolute inset-y-0 ${s.className} ${starts[i] > 0 ? `border-l-2 ${SURFACE[surface].gap}` : ''}`}
              style={{ left: percent(starts[i]), width: percent(s.width), ...s.style }}
            />
          ),
      )}
    </span>
  )
}

/** Legenda dei tratti, per chi non distingue i colori (WCAG 1.4.1): il Risparmio è il vuoto. */
export function BucketBarLegend({ surface }: { surface: Surface }) {
  const items = [
    { name: 'Necessità', swatch: 'bg-primary' },
    { name: 'Desideri', swatch: 'bg-chart-soft' },
    { name: 'Risparmio', swatch: `border border-border ${SURFACE[surface].fill}` },
  ]
  return (
    <div className="text-sm text-text-secondary">
      <p>Nella barra, da sinistra a destra:</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {items.map(({ name, swatch }) => (
          <li key={name} className="flex items-center gap-1.5">
            <span data-swatch aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${swatch}`} />
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
