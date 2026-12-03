import { CheckIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import Field from '@/components/Field'
import ScreenHeader from '@/components/ScreenHeader'
import { inputClass, primaryButtonClass, secondaryButtonClass } from '@/components/styles'
import { type Category, EXPENSE_CATEGORIES, INCOME_CATEGORIES, SPENDING_BUCKETS } from '@/config/categories'
import { db, getSettings, type Transaction } from '@/data/db'
import { today } from '@/lib/dates'
import { centsToInput, parseAmount } from '@/lib/money'
import { playSound } from '@/lib/sound'

interface Props {
  transaction?: Transaction // assente = nuovo movimento
  onDone: () => void // dopo Salva o Elimina
  onBack: () => void
}

interface FormValues {
  kind: Transaction['kind']
  amount: string
  categoryId: string
  date: string
  note: string
}

const KINDS = [
  { value: 'expense', label: 'Spesa' },
  { value: 'income', label: 'Entrata' },
] as const

export default function TransactionForm({ transaction, onDone, onBack }: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<FormValues>({
    defaultValues: {
      kind: transaction?.kind ?? 'expense',
      amount: transaction ? centsToInput(transaction.amountCents) : '',
      categoryId: transaction?.categoryId ?? '',
      date: transaction?.date ?? today(),
      note: transaction?.note ?? '',
    },
  })
  const [confirming, setConfirming] = useState(false)
  const deleteRef = useRef<HTMLButtonElement>(null)

  const kind = useWatch({ control, name: 'kind' })
  const options = (categories: Category[]) =>
    categories.map((c) => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ))

  async function save({ kind, amount, categoryId, date, note }: FormValues) {
    const data = { date, amountCents: parseAmount(amount)!, kind, categoryId, ...(note.trim() && { note: note.trim() }) }
    if (transaction) await db.transactions.put({ id: transaction.id, ...data })
    else await db.transactions.add(data)
    void getSettings().then((s) => s.soundsEnabled && playSound('save')) // non ritarda l'azione
    toast.success('Movimento salvato')
    onDone()
  }

  async function remove() {
    await db.transactions.delete(transaction!.id)
    void getSettings().then((s) => s.soundsEnabled && playSound('delete')) // non ritarda l'azione
    toast.success('Movimento eliminato')
    onDone()
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-4">
      <ScreenHeader title={transaction ? 'Modifica movimento' : 'Nuovo movimento'} onBack={onBack} />

      {/* Il focus sul primo campo non valido lo sposta react-hook-form (shouldFocusError) */}
      <form onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-6">
        <Field id="amount" label="Importo (€)" error={errors.amount?.message}>
          {(control) => (
            <input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              // Solo per un movimento nuovo: l'utente ha appena toccato "+", quindi il focus non arriva inatteso
              // e si scrive subito l'importo. Lo screen reader legge l'etichetta "Importo (€)"; in modifica il focus non si sposta.
              // oxlint-disable-next-line jsx-a11y/no-autofocus
              autoFocus={!transaction}
              {...register('amount', {
                // Il punto diventa subito virgola: il valore si legge sempre all'italiana
                onChange: (e) => {
                  if (e.target.value.includes('.')) setValue('amount', e.target.value.replaceAll('.', ','))
                },
                validate: (v) => parseAmount(v) !== null || 'Inserisci un importo maggiore di zero, per esempio 12,50.',
              })}
              className={inputClass}
            />
          )}
        </Field>

        {/* Subito dopo l'importo: i due dati da tastiera, uno dopo l'altro. Il dato salvato resta `note` */}
        <Field id="note" label="Descrizione (facoltativa)">
          {(control) => <input {...control} {...register('note')} className={inputClass} />}
        </Field>

        {/* Segmented button di Material 3: radio nascosti alla vista, la scelta è segnata da colore e spunta */}
        <fieldset>
          <legend className="mb-2 font-semibold">Tipo</legend>
          <div className="flex">
            {KINDS.map((k) => (
              <label
                key={k.value}
                className="relative flex min-h-11 flex-1 items-center justify-center gap-2 border border-border px-4 first:rounded-l last:rounded-r not-first:-ml-px has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
              >
                <input
                  type="radio"
                  value={k.value}
                  // le categorie di spesa ed entrata sono diverse
                  {...register('kind', { onChange: () => setValue('categoryId', '') })}
                  className="sr-only"
                />
                {kind === k.value && <CheckIcon />}
                {k.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Select nativo: per TalkBack è un solo elemento, e Android apre la sua lista di scelta.
            Le spese sono divise per bucket, così si vede dove va la spesa */}
        <Field id="category" label="Categoria" error={errors.categoryId?.message}>
          {(control) => (
            <select {...control} {...register('categoryId', { required: 'Scegli una categoria.' })} className={inputClass}>
              <option value="" disabled>
                Scegli una categoria
              </option>
              {kind === 'expense'
                ? SPENDING_BUCKETS.map((b) => (
                    <optgroup key={b.id} label={b.name}>
                      {options(EXPENSE_CATEGORIES.filter((c) => c.bucket === b.id))}
                    </optgroup>
                  ))
                : options(INCOME_CATEGORIES)}
            </select>
          )}
        </Field>

        <Field id="date" label="Data">
          {(control) => (
            <input
              {...control}
              type="date"
              required
              {...register('date', { setValueAs: (v: string) => v || today() })}
              className={inputClass}
            />
          )}
        </Field>

        <div className="flex flex-wrap gap-3">
          {/* Disattivato dal salvataggio fino al cambio di vista: un doppio tocco non aggiunge due movimenti */}
          <button type="submit" disabled={isSubmitting || isSubmitSuccessful} className={primaryButtonClass}>
            Salva
          </button>
          {transaction && (
            <button ref={deleteRef} type="button" onClick={() => setConfirming(true)} className={`${secondaryButtonClass} ml-auto`}>
              Elimina
            </button>
          )}
        </div>
      </form>

      {transaction && (
        <ConfirmDialog
          open={confirming}
          title="Eliminare questo movimento?"
          confirmLabel="Elimina"
          onConfirm={remove}
          onClose={() => setConfirming(false)}
          returnFocusRef={deleteRef}
        />
      )}
    </main>
  )
}
