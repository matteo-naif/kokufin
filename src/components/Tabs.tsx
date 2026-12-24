import { type KeyboardEvent, type ReactNode, type RefObject, useId, useRef } from 'react'

interface Tab {
  id: string
  label: string
  panel: ReactNode
}

interface Props {
  label: string // nome accessibile della tablist
  tabs: Tab[]
  selected: string
  onSelect: (id: string) => void
  stickyTop?: string // distanza dall'alto della riga dei tab fissa, per lasciare spazio a una fascia sopra
  selectedRef?: RefObject<HTMLButtonElement | null> // pulsante della tab scelta, per riportarci il focus da fuori
}

/**
 * Tab con attivazione automatica secondo il pattern ARIA (APG):
 * frecce sinistra/destra, Home e Fine spostano focus e selezione.
 */
export default function Tabs({ label, tabs, selected, onSelect, stickyTop = '0', selectedRef }: Props) {
  const baseId = useId()
  const refs = useRef(new Map<string, HTMLButtonElement>())

  function onKeyDown(e: KeyboardEvent) {
    const index = tabs.findIndex((t) => t.id === selected)
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    onSelect(tabs[next].id)
    refs.current.get(tabs[next].id)!.focus()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Sticky: scorrendo un pannello lungo i tab restano in alto, si cambia vista senza risalire.
          Scrollable tab di Material 3: se le etichette non stanno in una riga (carattere al 200% su 320 px)
          la riga scorre in orizzontale invece di uscire dallo schermo. La linea sotto i tab è un'ombra interna:
          un bordo con il -mb-px dei tab verrebbe tagliato dall'overflow. */}
      <div
        role="tablist"
        aria-label={label}
        style={{ top: stickyTop }}
        className="sticky z-10 flex overflow-x-auto bg-bg shadow-[inset_0_-1px_0_var(--color-border)]"
      >
        {tabs.map((t) => {
          const isSelected = t.id === selected
          return (
            <button
              key={t.id}
              ref={(el) => {
                if (el) refs.current.set(t.id, el)
                else refs.current.delete(t.id)
                if (isSelected && selectedRef) selectedRef.current = el
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${t.id}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${t.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(t.id)}
              onKeyDown={onKeyDown}
              // Selezione indicata da peso del testo e sottolineatura spessa, non solo dal colore.
              // Contorno del focus dentro il tab: fuori verrebbe tagliato dall'overflow della tablist
              className={`min-h-12 flex-1 border-b-4 px-4 whitespace-nowrap focus-visible:-outline-offset-2 ${
                isSelected ? 'border-primary font-semibold text-text' : 'border-transparent text-text-secondary'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      {/* Tutti i pannelli restano nel DOM: aria-controls punta sempre a un elemento esistente */}
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${baseId}-panel-${t.id}`}
          aria-labelledby={`${baseId}-tab-${t.id}`}
          hidden={t.id !== selected}
        >
          {t.panel}
        </div>
      ))}
    </div>
  )
}
