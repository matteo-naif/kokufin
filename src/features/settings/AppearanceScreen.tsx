import { useState } from 'react'
import ScreenHeader from '@/components/ScreenHeader'
import { getTheme, setTheme, type Theme } from '@/lib/theme'

const THEMES: { id: Theme; name: string; description?: string }[] = [
  { id: 'system', name: 'Sistema', description: 'Segue il tema del telefono' },
  { id: 'light', name: 'Chiaro' },
  { id: 'dark', name: 'Scuro' },
]

/** Scelta del tema (spec appearance): si applica al tocco, senza "Salva". */
export default function AppearanceScreen({ onBack }: { onBack: () => void }) {
  const [theme, setChosen] = useState(getTheme)

  function choose(next: Theme) {
    setTheme(next)
    setChosen(next)
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-4">
      <ScreenHeader title="Aspetto" onBack={onBack} />
      <fieldset>
        {/* h2 nel legend: nome del gruppo e titolo di sezione, come in Preferenze */}
        <legend className="mb-2">
          <h2 className="font-heading text-xl font-bold">Tema</h2>
        </legend>
        {THEMES.map((t) => (
          <label key={t.id} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 border-b border-separator py-3">
            <span className="flex flex-col">
              <span className="font-semibold">{t.name}</span>{' '}
              {t.description && <span className="text-text-secondary">{t.description}</span>}
            </span>
            <input
              type="radio"
              name="theme"
              value={t.id}
              checked={theme === t.id}
              onChange={() => choose(t.id)}
              // Cerchio disegnato con i token: quello del browser al buio ha un fondo grigio fuori dalla palette
              className="grid size-6 shrink-0 cursor-pointer appearance-none place-content-center rounded-full border-2 border-border before:size-3 before:rounded-full checked:border-primary checked:before:bg-primary"
            />
          </label>
        ))}
      </fieldset>
    </main>
  )
}
