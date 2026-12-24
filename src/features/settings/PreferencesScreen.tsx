import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import BucketBar, { BucketBarLegend } from '@/components/BucketBar'
import ScreenHeader from '@/components/ScreenHeader'
import { primaryButtonClass } from '@/components/styles'
import type { SpendingBucket } from '@/config/categories'
import { db, getSettings, type Settings } from '@/data/db'

interface Props {
  onSaved: () => void
  onBack: () => void
}

type Pct = Settings['idealPct']

interface FormValues {
  idealPct: Pct
  soundsEnabled: boolean
}

// Modelli pronti. Il modello scelto non si salva: all'apertura si riconosce dalle percentuali
const MODELS: { id: string; name: string; description: string; pct: Pct }[] = [
  { id: 'balance', name: 'Equilibrio', description: "Un po' per tutto", pct: { essentials: 50, pleasure: 30, savings: 20 } },
  { id: 'home', name: 'Casa al primo posto', description: 'Se affitto o mutuo pesano molto', pct: { essentials: 60, pleasure: 20, savings: 20 } },
  { id: 'saver', name: 'Metto da parte', description: 'Se stai risparmiando per qualcosa', pct: { essentials: 50, pleasure: 20, savings: 30 } },
]
const CUSTOM = 'custom'

const STEP = 5
const SPENDING: { id: SpendingBucket; name: string }[] = [
  { id: 'essentials', name: 'Necessità' },
  { id: 'pleasure', name: 'Desideri' },
]

const sameModel = (a: Pct, b: Pct) => a.essentials === b.essentials && a.pleasure === b.pleasure && a.savings === b.savings

/** Multiplo di 5 più vicino nella direzione del passo: 33 diventa 35 o 30. */
function stepPct(value: number, direction: 1 | -1, max: number): number {
  const next = direction === 1 ? Math.floor(value / STEP) * STEP + STEP : Math.ceil(value / STEP) * STEP - STEP
  return Math.min(Math.max(next, 0), max)
}

/** Carica le impostazioni salvate, poi mostra il form con quei valori. */
export default function PreferencesScreen(props: Props) {
  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-4">
      <ScreenHeader title="Preferenze" onBack={props.onBack} />
      {settings && <SettingsForm settings={settings} onSaved={props.onSaved} />}
    </main>
  )
}

function SettingsForm({ settings, onSaved }: { settings: Settings; onSaved: () => void }) {
  const introId = useId()
  const soundsId = useId()
  const soundsDescriptionId = useId()
  const [model, setModel] = useState(() => MODELS.find((m) => sameModel(m.pct, settings.idealPct))?.id ?? CUSTOM)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { idealPct: settings.idealPct, soundsEnabled: settings.soundsEnabled },
  })
  const pct = useWatch({ control, name: 'idealPct' })
  const soundsEnabled = useWatch({ control, name: 'soundsEnabled' })

  function choose(id: string) {
    setModel(id)
    // "Su misura" parte dalle percentuali del modello scelto prima
    const chosen = MODELS.find((m) => m.id === id)
    if (chosen) setValue('idealPct', chosen.pct)
  }

  // Il Risparmio è quello che resta: la somma è sempre 100
  function step(bucket: SpendingBucket, direction: 1 | -1) {
    const next = stepPct(pct[bucket], direction, pct[bucket] + pct.savings)
    setValue('idealPct', { ...pct, [bucket]: next, savings: pct.savings + pct[bucket] - next })
  }

  async function save({ idealPct, soundsEnabled }: FormValues) {
    await db.settings.put({ id: 'default', idealPct, soundsEnabled })
    toast.success('Impostazioni salvate')
    onSaved()
  }

  const options = [...MODELS, { id: CUSTOM, name: 'Su misura', description: 'Decidi tu le percentuali', pct }]

  return (
    <form onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-6">
      <fieldset aria-describedby={introId} className="flex flex-col gap-3">
        {/* h2 nel legend: nome del gruppo e titolo di sezione, raggiungibile con la navigazione per titoli */}
        <legend className="mb-2">
          <h2 className="font-heading text-xl font-bold">Che mese vuoi?</h2>
        </legend>
        <p id={introId} className="mb-1">
          Scegli la divisione delle entrate più vicina a te.
        </p>
        {/* Radio nativi nascosti alla vista, come il segmented button del form: frecce e stato sono del browser */}
        {options.map((o) => {
          const shown = o.id !== CUSTOM || model === CUSTOM
          return (
            <label
              key={o.id}
              className="flex cursor-pointer flex-col gap-2 rounded-field border border-border p-4 has-checked:border-primary has-checked:bg-surface has-checked:ring-1 has-checked:ring-primary has-checked:ring-inset has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input type="radio" name="model" value={o.id} checked={model === o.id} onChange={() => choose(o.id)} className="sr-only" />
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span data-name className="font-semibold">
                  {o.name}
                </span>{' '}
                {shown && (
                  <>
                    <span aria-hidden="true" className="font-semibold">
                      {o.pct.essentials} / {o.pct.pleasure} / {o.pct.savings}
                    </span>
                    <span className="sr-only">
                      Necessità {o.pct.essentials}%, Desideri {o.pct.pleasure}%, Risparmio {o.pct.savings}%.
                    </span>
                  </>
                )}
              </span>{' '}
              <span className="text-sm text-text-secondary">{o.description}</span>
              {shown && (
                <BucketBar
                  surface="bg"
                  className="h-3.5"
                  segments={[
                    { id: 'essentials', width: o.pct.essentials / 100, className: 'bg-primary' },
                    { id: 'pleasure', width: o.pct.pleasure / 100, className: 'bg-chart-soft' },
                  ]}
                />
              )}
            </label>
          )
        })}
        <BucketBarLegend surface="bg" />
      </fieldset>

      {model === CUSTOM && (
        <div className="flex flex-col">
          {SPENDING.map((b) => (
            <Stepper
              key={b.id}
              bucket={b.id}
              name={b.name}
              value={pct[b.id]}
              canDecrease={pct[b.id] > 0}
              canIncrease={pct.savings > 0}
              onStep={(direction) => step(b.id, direction)}
            />
          ))}
          <div className="flex min-h-16 items-center justify-between gap-4 py-2">
            <span className="flex flex-col">
              <span className="font-semibold">Risparmio</span>
              <span className="text-sm text-text-secondary">quello che resta</span>
            </span>
            {/* Non è una regione live: a ogni passo TalkBack leggerebbe due numeri */}
            <span data-testid="pct-savings" className="text-lg font-semibold">
              {pct.savings}%
            </span>
          </div>
        </div>
      )}

      <section aria-labelledby={soundsId} className="flex flex-col gap-2 border-t border-separator pt-6">
        <h2 id={soundsId} className="font-heading text-xl font-bold">
          Suoni
        </h2>
        <p id={soundsDescriptionId}>Un suono breve quando tocchi Aggiungi, Salva ed Elimina.</p>
        {/* Interruttore: checkbox nativo con role="switch" e aria-checked, lo screen reader legge acceso/spento.
            L'etichetta copre tutta la riga, così l'area di tocco supera 44 px. */}
        <label className="flex min-h-11 items-center justify-between gap-4 font-semibold">
          Suoni al tocco
          <input
            type="checkbox"
            role="switch"
            aria-checked={soundsEnabled}
            aria-describedby={soundsDescriptionId}
            {...register('soundsEnabled')}
            // Stato indicato dalla posizione del cerchio, non solo dal colore
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-border bg-separator before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:border before:border-border before:bg-bg checked:border-primary checked:bg-primary checked:before:translate-x-5"
          />
        </label>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-separator pt-6">
        {/* Disattivato durante il salvataggio: un doppio tocco tornerebbe indietro due volte */}
        <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
          Salva
        </button>
      </div>
    </form>
  )
}

const stepButtonClass =
  'flex size-11 shrink-0 items-center justify-center rounded-full border border-border aria-disabled:cursor-default aria-disabled:border-text/12 aria-disabled:text-text/38'

interface StepperProps {
  bucket: SpendingBucket
  name: string
  value: number
  canDecrease: boolean
  canIncrease: boolean
  onStep: (direction: 1 | -1) => void
}

/**
 * Meno e più per una percentuale. Al limite il pulsante è aria-disabled e non disabled: un pulsante
 * che si disabilita mentre ha il focus lo perde. Il valore è una regione live: si annuncia solo lui.
 */
function Stepper({ bucket, name, value, canDecrease, canIncrease, onStep }: StepperProps) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-4 border-b border-separator py-2">
      <span className="font-semibold">
        {name}
      </span>
      <span className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Diminuisci ${name}`}
          aria-disabled={!canDecrease || undefined}
          onClick={() => canDecrease && onStep(-1)}
          className={stepButtonClass}
        >
          <MinusIcon />
        </button>
        <span data-testid={`pct-${bucket}`} aria-live="polite" className="min-w-14 text-center text-lg font-semibold">
          {value}%
        </span>
        <button
          type="button"
          aria-label={`Aumenta ${name}`}
          aria-disabled={!canIncrease || undefined}
          onClick={() => canIncrease && onStep(1)}
          className={stepButtonClass}
        >
          <PlusIcon />
        </button>
      </span>
    </div>
  )
}
