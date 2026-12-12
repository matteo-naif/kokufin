import { Select } from '@base-ui/react/select'
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { createElement, type Ref, useRef } from 'react'
import { inputClass } from '@/components/styles'
import { type Category, CATEGORY_ICON, CATEGORY_NAME, EXPENSE_CATEGORIES, INCOME_CATEGORIES, SPENDING_BUCKETS } from '@/config/categories'
import type { Transaction } from '@/data/db'

interface Props {
  /** Attributi da Field: id per la label, aria-invalid e aria-describedby per l'errore. */
  control: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }
  kind: Transaction['kind']
  value: string // '' = nessuna scelta
  onChange: (value: string) => void
  ref: Ref<HTMLButtonElement> // per il focus sul campo non valido
}

/**
 * Select delle categorie con Base UI: il select nativo non mostra icone nelle voci.
 * Il campo chiuso è un solo elemento per TalkBack, come il select nativo (design, "Form: prima il prototipo").
 */
export default function CategorySelect({ control, kind, value, onChange, ref }: Props) {
  // La lista si apre qui, dentro <main>, e non in fondo a <body>: tutto il contenuto resta in un landmark
  const portalRef = useRef<HTMLDivElement>(null)
  return (
    <>
      <Select.Root value={value || null} onValueChange={(v: string | null) => onChange(v ?? '')}>
        <Select.Trigger {...control} ref={ref} className={`${inputClass} flex items-center gap-2 text-left`}>
          {/* flex-1: il valore occupa la riga, il chevron va in fondo a destra */}
          <Select.Value className="flex min-w-0 flex-1">
            {(id: string | null) =>
              id ? (
                <span className="flex min-w-0 items-center gap-2">
                  <CategoryIcon id={id} />
                  {CATEGORY_NAME.get(id)}
                </span>
              ) : (
                'Scegli una categoria'
              )
            }
          </Select.Value>
          <CaretDownIcon className="shrink-0" />
        </Select.Trigger>
        <Select.Portal container={portalRef}>
          {/* Sotto il campo, non sopra la voce scelta: con il tocco Base UI fa già così */}
          <Select.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-10">
            <Select.Popup className="max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded border border-border bg-bg py-1 text-text shadow-lg">
              {kind === 'expense'
                ? SPENDING_BUCKETS.map((b) => (
                    <Select.Group key={b.id}>
                      {/* Base UI nasconde il titolo (aria-hidden) e lo usa solo come nome del gruppo, che TalkBack
                          non legge: qui l'attributo si toglie, così il titolo si sente mentre si scorre la lista.
                          Con aria-hidden="false" axe segnala aria-required-children; senza attributo no */}
                      <Select.GroupLabel aria-hidden={undefined} className="px-3 pt-3 pb-1 text-sm font-bold text-text-secondary">
                        {b.name}
                      </Select.GroupLabel>
                      <Items categories={EXPENSE_CATEGORIES.filter((c) => c.bucket === b.id)} />
                    </Select.Group>
                  ))
                : <Items categories={INCOME_CATEGORIES} />}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      {/* contents: nessun box, quindi nessuno spazio in più nel Field */}
      <div ref={portalRef} className="contents" />
    </>
  )
}

/** Voci alte almeno 44 px: icona, nome e spunta sulla voce scelta. */
function Items({ categories }: { categories: Category[] }) {
  return categories.map((c) => (
    <Select.Item
      key={c.id}
      value={c.id}
      className="flex min-h-11 cursor-default items-center gap-3 px-3 py-2 outline-none data-highlighted:bg-surface"
    >
      <CategoryIcon id={c.id} />
      <Select.ItemText className="flex-1">{c.name}</Select.ItemText>
      <Select.ItemIndicator>
        <CheckIcon />
      </Select.ItemIndicator>
    </Select.Item>
  ))
}

/** Icona decorativa della categoria: aria-hidden da IconProvider. */
function CategoryIcon({ id }: { id: string }) {
  return createElement(CATEGORY_ICON.get(id)!, { className: 'shrink-0' })
}
