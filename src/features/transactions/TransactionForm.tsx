import { CheckIcon, TrashIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import DatePicker from '@/components/DatePicker'
import Field from '@/components/Field'
import ScreenHeader from '@/components/ScreenHeader'
import { destructiveOutlineButtonClass, inputClass, primaryButtonClass } from '@/components/styles'
import { db, getSettings, type Transaction } from '@/data/db'
import CategorySelect from '@/features/transactions/CategorySelect'
import { isMonthClosed, monthLabel, monthOf, today } from '@/lib/dates'
import { centsToInput, parseAmount } from '@/lib/money'
import { playSound } from '@/lib/sound'

interface Props {
  transaction?: Transaction // assente = nuovo movimento
  initialKind?: Transaction['kind'] // tipo di partenza del nuovo movimento, di default Spesa
  onDone: () => void // dopo Salva
  onDeleted: (transaction: Transaction) => void // dopo Elimina, con il movimento eliminato: chi lo riceve mostra il toast con "Annulla"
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

export default function TransactionForm({ transaction, initialKind, onDone, onDeleted, onBack }: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<FormValues>({
    defaultValues: {
      kind: transaction?.kind ?? initialKind ?? 'expense',
      amount: transaction ? centsToInput(transaction.amountCents) : '',
      categoryId: transaction?.categoryId ?? '',
      date: transaction?.date ?? today(),
      note: transaction?.note ?? '',
    },
  })
  const [confirming, setConfirming] = useState(false)
  const deleteRef = useRef<HTMLButtonElement>(null)

  const kind = useWatch({ control, name: 'kind' })

  async function save({ kind, amount, categoryId, date, note }: FormValues) {
    const data = { date, amountCents: parseAmount(amount)!, kind, categoryId, ...(note.trim() && { note: note.trim() }) }
    if (transaction) await db.transactions.put({ id: transaction.id, ...data })
    else await db.transactions.add(data)
    void getSettings().then((s) => s.soundsEnabled && playSound('save')) // non ritarda l'azione
    // Un mese chiuso cambia il suo risultato: l'avviso dice quale mese è stato aggiornato
    const month = monthOf(date)
    toast.success(
      isMonthClosed(month) ? `Movimento salvato. Mese aggiornato: ${monthLabel(month).toLowerCase()}` : 'Movimento salvato',
    )
    onDone()
  }

  async function remove() {
    await db.transactions.delete(transaction!.id)
    void getSettings().then((s) => s.soundsEnabled && playSound('delete')) // non ritarda l'azione
    onDeleted(transaction!)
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
                // Il punto diventa subito virgola: il valore si legge sempre all'italiana.
                // Tutto ciò che non è cifra o virgola (lettere, segno meno, spazi) viene tolto mentre si scrive,
                // come le cifre oltre la seconda dopo la prima virgola: l'importo è in centesimi.
                onChange: (e) => {
                  const clean = e.target.value
                    .replaceAll('.', ',')
                    .replace(/[^\d,]/g, '')
                    .replace(/^([^,]*,\d{2})\d+/, '$1')
                  if (clean !== e.target.value) setValue('amount', clean)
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
                className="relative flex min-h-11 flex-1 items-center justify-center gap-2 border border-border px-4 first:rounded-l-full last:rounded-r-full not-first:-ml-px has-checked:border-primary has-checked:bg-primary has-checked:text-on-fill has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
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

        {/* Select di Base UI, con le icone nelle voci: per TalkBack il campo chiuso è un solo elemento.
            Le spese sono divise per bucket, così si vede dove va la spesa */}
        <Field id="category" label="Categoria" error={errors.categoryId?.message}>
          {(fieldControl) => (
            <Controller
              control={control}
              name="categoryId"
              rules={{ required: 'Scegli una categoria.' }}
              render={({ field }) => (
                <CategorySelect control={fieldControl} kind={kind} value={field.value} onChange={field.onChange} ref={field.ref} />
              )}
            />
          )}
        </Field>

        <Field id="date" label="Data">
          {(fieldControl) => (
            <Controller
              control={control}
              name="date"
              render={({ field }) => <DatePicker control={fieldControl} value={field.value} onChange={field.onChange} ref={field.ref} />}
            />
          )}
        </Field>

        <div className="flex flex-wrap gap-3">
          {/* Disattivato dal salvataggio fino al cambio di vista: un doppio tocco non aggiunge due movimenti */}
          <button type="submit" disabled={isSubmitting || isSubmitSuccessful} className={primaryButtonClass}>
            Salva
          </button>
          {transaction && (
            <button ref={deleteRef} type="button" onClick={() => setConfirming(true)} className={`${destructiveOutlineButtonClass} ml-auto`}>
              <TrashIcon />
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
