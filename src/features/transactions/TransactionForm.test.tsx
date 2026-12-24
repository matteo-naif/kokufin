// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { BriefcaseIcon, ForkKnifeIcon } from '@phosphor-icons/react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import Toaster from '@/components/Toaster'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/config/categories'
import { db, type Transaction } from '@/data/db'
import TransactionForm from '@/features/transactions/TransactionForm'
import { axeViolations } from '@/lib/axe'
import { today } from '@/lib/dates'
import { playSound } from '@/lib/sound'

// jsdom non riproduce audio: si controlla solo quale suono parte
vi.mock('@/lib/sound', () => ({ playSound: vi.fn() }))

// jsdom non implementa <dialog>: stub minimo
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
    // Come il browser: focus sull'elemento con autofocus, altrimenti sul primo pulsante
    ;(this.querySelector<HTMLElement>('[autofocus]') ?? this.querySelector<HTMLElement>('button'))?.focus()
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

// Data fissa: il toast dipende dal mese chiuso. Solo Date: timer veri per Dexie e user-event
beforeAll(() => vi.useFakeTimers({ toFake: ['Date'] }))
afterAll(() => vi.useRealTimers())

beforeEach(async () => {
  vi.setSystemTime(new Date(2026, 10, 25))
  await db.transactions.clear()
  await db.settings.clear()
  vi.mocked(playSound).mockClear()
})

// Lo stato dei toast di sonner è globale: senza dismiss un toast passa al test successivo
afterEach(() => {
  cleanup()
  toast.dismiss()
})

function setup(transaction?: Transaction, initialKind?: Transaction['kind']) {
  const onDone = vi.fn()
  const onDeleted = vi.fn()
  const onBack = vi.fn()
  render(
    <>
      <TransactionForm transaction={transaction} initialKind={initialKind} onDone={onDone} onDeleted={onDeleted} onBack={onBack} />
      <Toaster />
    </>,
    { wrapper: IconProvider },
  )
  return { user: userEvent.setup(), onDone, onDeleted, onBack }
}

const categoryField = () => screen.getByRole('combobox', { name: 'Categoria' })

/** Apre la lista delle categorie e la restituisce. */
async function openCategories(user: ReturnType<typeof userEvent.setup>) {
  await user.click(categoryField())
  return screen.findByRole('listbox')
}

/** Sceglie una categoria dalla lista, come con il dito. */
async function chooseCategory(user: ReturnType<typeof userEvent.setup>, name: string) {
  const list = await openCategories(user)
  await user.click(within(list).getByRole('option', { name }))
}

/** Campo Data: un pulsante il cui nome è l'etichetta seguita dalla data scelta. */
function dateField() {
  return screen.getByRole('button', { name: /^Data / })
}

/** Apre il calendario, va indietro di `monthsBack` mesi e sceglie il giorno, come con il dito. */
async function chooseDate(user: ReturnType<typeof userEvent.setup>, monthsBack: number, day: RegExp) {
  await user.click(dateField())
  for (let i = 0; i < monthsBack; i++) await user.click(await screen.findByRole('button', { name: 'Vai al mese precedente' }))
  await user.click(await screen.findByRole('button', { name: day }))
}

/** Nomi delle categorie tra le opzioni di un contenitore. */
function categoryOptions(container: HTMLElement) {
  return within(container)
    .getAllByRole('option')
    .map((o) => o.textContent)
}

/** Tracciati dell'icona, per confrontarla con quella attesa. */
function iconPaths(Icon: typeof ForkKnifeIcon) {
  const { container } = render(<Icon />, { wrapper: IconProvider })
  const html = container.querySelector('svg')!.innerHTML
  container.remove()
  return html
}

describe('TransactionForm', () => {
  it('nessuna violazione axe nel nuovo movimento, anche con gli errori e con tipo Entrata', async () => {
    const { user } = setup()
    expect(await axeViolations()).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Salva' }))
    await screen.findAllByRole('alert')
    expect(await axeViolations()).toEqual([])
    await user.click(screen.getByRole('radio', { name: 'Entrata' }))
    expect(await axeViolations()).toEqual([])
  })

  it('nessuna violazione axe in modifica e nella conferma di eliminazione', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const { user } = setup((await db.transactions.get(id))!)
    expect(await axeViolations()).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Elimina' }))
    expect(await axeViolations()).toEqual([])
  })

  // Spec navigation, requisito "Freccia indietro"
  it('ha la freccia Indietro accanto al titolo, che esce senza salvare; non c\'è il pulsante Annulla', async () => {
    const { user, onDone, onBack } = setup()
    expect(screen.queryByRole('button', { name: 'Annulla' })).toBeNull()
    await user.type(screen.getByLabelText('Importo (€)'), '12,50')
    const back = screen.getByRole('button', { name: 'Torna indietro' })
    expect(back.className).toContain('size-11')
    expect(back.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    await user.click(back)

    expect(onBack).toHaveBeenCalled()
    expect(onDone).not.toHaveBeenCalled()
    expect(await db.transactions.count()).toBe(0)
  })

  it('salva una spesa con la data di oggi', async () => {
    const { user, onDone } = setup()
    await user.type(screen.getByLabelText('Importo (€)'), '12,50')
    await chooseCategory(user, 'Ristoranti')
    await user.click(screen.getByRole('button', { name: 'Salva' }))

    expect(onDone).toHaveBeenCalled()
    expect(await screen.findByText('Movimento salvato')).toBeTruthy()
    const saved = await db.transactions.toArray()
    expect(saved).toEqual([
      { id: expect.any(Number), date: today(), amountCents: 1250, kind: 'expense', categoryId: 'restaurants' },
    ])
  })

  // Un importo negativo non si può scrivere: il segno meno viene tolto (test "accetta solo cifre")
  it.each(['', '0', '0,00'])('blocca il salvataggio con importo %j e mostra l\'errore', async (amount) => {
    const { user, onDone } = setup()
    const input = screen.getByLabelText('Importo (€)')
    if (amount) await user.type(input, amount)
    await chooseCategory(user, 'Ristoranti')
    await user.click(screen.getByRole('button', { name: 'Salva' }))

    expect(onDone).not.toHaveBeenCalled()
    expect(await db.transactions.count()).toBe(0)
    const error = screen.getByRole('alert')
    expect(error.textContent).toMatch(/importo maggiore di zero/)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe(error.id)
    expect(document.activeElement).toBe(input)
    expect(screen.queryByText('Movimento salvato')).toBeNull()
  })

  // Spec transactions, scenario "Ordine dei campi"
  it('mostra i campi nell\'ordine importo, descrizione, tipo, categoria, data', () => {
    setup()
    const fields = [
      screen.getByLabelText('Importo (€)'),
      screen.getByLabelText('Descrizione (facoltativa)'),
      screen.getByRole('group', { name: 'Tipo' }),
      screen.getByLabelText('Categoria'),
      screen.getByLabelText('Data'),
    ]
    for (let i = 1; i < fields.length; i++) {
      expect(fields[i - 1].compareDocumentPosition(fields[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  // Spec transactions, scenario "Descrizione facoltativa": in modifica compare quella salvata
  it('mostra la descrizione salvata nel campo Descrizione', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries', note: 'mercato' })
    setup((await db.transactions.get(id))!)
    expect((screen.getByLabelText('Descrizione (facoltativa)') as HTMLInputElement).value).toBe('mercato')
  })

  // Spec transactions, scenario "Punto o virgola nell'importo"
  it('trasforma il punto in virgola mentre si scrive l\'importo', async () => {
    const { user } = setup()
    const input = screen.getByLabelText('Importo (€)') as HTMLInputElement
    await user.type(input, '12.5')
    expect(input.value).toBe('12,5')
    await chooseCategory(user, 'Spesa alimentare')
    await user.click(screen.getByRole('button', { name: 'Salva' }))
    await vi.waitFor(async () => expect((await db.transactions.toArray())[0]?.amountCents).toBe(1250))
  })

  it('nel campo importo accetta solo cifre, virgola e punto', async () => {
    const { user } = setup()
    const input = screen.getByLabelText('Importo (€)') as HTMLInputElement
    await user.type(input, 'a1-2 e.5€x')
    expect(input.value).toBe('12,5')
  })

  it('nel campo importo non accetta più di due cifre decimali', async () => {
    const { user } = setup()
    const input = screen.getByLabelText('Importo (€)') as HTMLInputElement
    await user.type(input, '12.3456')
    expect(input.value).toBe('12,34')
  })

  it('mette il focus sull\'importo solo per un movimento nuovo', async () => {
    setup()
    expect(document.activeElement).toBe(screen.getByLabelText('Importo (€)'))
    cleanup()

    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    setup((await db.transactions.get(id))!)
    expect(document.activeElement).not.toBe(screen.getByLabelText('Importo (€)'))
  })

  it('blocca il salvataggio senza categoria e sposta il focus sul campo', async () => {
    const { user, onDone } = setup()
    await user.type(screen.getByLabelText('Importo (€)'), '10')
    await user.click(screen.getByRole('button', { name: 'Salva' }))

    expect(onDone).not.toHaveBeenCalled()
    const error = screen.getByRole('alert')
    expect(error.textContent).toBe('Scegli una categoria.')
    const field = categoryField()
    expect(field.getAttribute('aria-invalid')).toBe('true')
    expect(field.getAttribute('aria-describedby')).toBe(error.id)
    expect(document.activeElement).toBe(field)
  })

  // Spec transactions, scenario "Scelta del tipo": la scelta non dipende solo dal colore
  it('il segmento scelto ha l\'icona di spunta, l\'altro no', async () => {
    const { user } = setup()
    const checked = (name: string) => screen.getByRole('radio', { name }).closest('label')!.querySelector('svg') !== null
    expect([checked('Spesa'), checked('Entrata')]).toEqual([true, false])
    await user.click(screen.getByRole('radio', { name: 'Entrata' }))
    expect([checked('Spesa'), checked('Entrata')]).toEqual([false, true])
  })

  // Spec transactions, scenario "Scelta della categoria"
  it('la categoria è un menu che parte da "Scegli una categoria"; cambiare tipo azzera la scelta', async () => {
    const { user } = setup()
    expect(categoryField().textContent).toBe('Scegli una categoria')

    await chooseCategory(user, 'Ristoranti')
    expect(categoryField().textContent).toBe('Ristoranti')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(categoryField())
    await user.click(screen.getByRole('radio', { name: 'Entrata' }))
    expect(categoryField().textContent).toBe('Scegli una categoria')
  })

  it('con tipo Entrata mostra solo le categorie delle entrate', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('radio', { name: 'Entrata' }))
    expect(categoryOptions(await openCategories(user))).toEqual(INCOME_CATEGORIES.map((c) => c.name))
  })

  it('con tipo Spesa mostra solo le categorie di spesa', async () => {
    const { user } = setup()
    expect(categoryOptions(await openCategories(user))).toEqual(EXPENSE_CATEGORIES.map((c) => c.name))
  })

  it('raggruppa le categorie di spesa per bucket, con il titolo del gruppo leggibile dallo screen reader', async () => {
    const { user } = setup()
    const list = await openCategories(user)
    for (const [bucket, name] of [
      ['essentials', 'Necessità'],
      ['pleasure', 'Desideri'],
    ]) {
      const group = within(list).getByRole('group', { name })
      expect(categoryOptions(group)).toEqual(EXPENSE_CATEGORIES.filter((c) => c.bucket === bucket).map((c) => c.name))
      // TalkBack non legge il nome del gruppo: il titolo non deve essere nascosto (design, esito del prototipo)
      expect(within(group).getByText(name).closest('[aria-hidden="true"]')).toBeNull()
    }
  })

  // Spec transactions, scenario "Icona della categoria scelta"
  it('ogni voce ha l\'icona della categoria; la scelta la mostra nel campo e senza scelta non c\'è', async () => {
    const { user } = setup()
    expect(categoryField().querySelectorAll('svg')).toHaveLength(1) // solo il chevron

    const list = await openCategories(user)
    const option = within(list).getByRole('option', { name: 'Ristoranti' })
    expect(option.querySelector('svg')!.innerHTML).toBe(iconPaths(ForkKnifeIcon))
    await user.click(option)

    const [icon] = categoryField().querySelectorAll('svg')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.innerHTML).toBe(iconPaths(ForkKnifeIcon))
    // Nel cerchio di Desideri da 32 px (spec appearance, "Colore dei bucket")
    const circle = icon.parentElement!
    expect(circle.className).toContain('bg-chart-soft')
    expect(circle.style.width).toBe('2rem')
  })

  it('in modifica mostra già la categoria salvata con la sua icona', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 150000, kind: 'income', categoryId: 'salary' })
    setup((await db.transactions.get(id))!)
    expect(categoryField().textContent).toBe('Stipendio')
    expect(categoryField().querySelector('svg')!.innerHTML).toBe(iconPaths(BriefcaseIcon))
  })

  it('nessuna violazione axe con la lista delle categorie aperta', async () => {
    const { user } = setup()
    await openCategories(user)
    expect(await axeViolations()).toEqual([])
  })

  // Spec transactions, scenario "Scelta della data"
  describe('scelta della data', () => {
    it('il campo mostra la data di oggi e l\'icona del calendario, ed è letto come etichetta e data', () => {
      setup()
      const field = screen.getByRole('button', { name: 'Data 25 novembre 2026' })
      expect(field.textContent).toBe('25 novembre 2026')
      expect(field.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
      expect(field.getAttribute('aria-haspopup')).toBe('dialog')
    })

    it('apre il calendario del mese con il giorno scelto selezionato e il focus su di esso', async () => {
      const { user } = setup()
      await user.click(dateField())
      const grid = await screen.findByRole('grid', { name: 'novembre 2026' })
      expect(within(grid).getByRole('gridcell', { selected: true }).textContent).toBe('25')
      expect(document.activeElement).toBe(within(grid).getByRole('button', { name: /25 novembre 2026, selezionato/ }))
      // Settimana da lunedì. Le intestazioni sono nascoste allo screen reader: ogni giorno ha già il nome completo
      expect(within(grid).getAllByRole('columnheader', { hidden: true })[0].textContent).toBe('lun')
      // Il calendario prende il nome dall'etichetta del campo
      expect(screen.getByRole('dialog', { name: 'Data' })).toBeTruthy()
    })

    it('la scelta di un giorno chiude il calendario, riporta il focus sul campo e salva quella data', async () => {
      const { user, onDone } = setup()
      await user.type(screen.getByLabelText('Importo (€)'), '50')
      await chooseCategory(user, 'Ristoranti')
      await chooseDate(user, 1, /28 ottobre 2026/)

      await vi.waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Data 28 ottobre 2026' }))

      await user.click(screen.getByRole('button', { name: 'Salva' }))
      await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
      expect((await db.transactions.toArray())[0].date).toBe('2026-10-28')
    })

    it('in modifica il calendario si apre sul mese del movimento', async () => {
      const id = await db.transactions.add({ date: '2026-09-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
      const { user } = setup((await db.transactions.get(id))!)
      expect(dateField().textContent).toBe('3 settembre 2026')
      await user.click(dateField())
      expect(await screen.findByRole('grid', { name: 'settembre 2026' })).toBeTruthy()
    })

    it('nessuna violazione axe con il calendario aperto', async () => {
      const { user } = setup()
      await user.click(dateField())
      await screen.findByRole('grid')
      expect(await axeViolations()).toEqual([])
    })
  })

  it('modifica un movimento esistente', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const tx = (await db.transactions.get(id))!
    const { user, onDone } = setup(tx)

    const input = screen.getByLabelText('Importo (€)')
    expect((input as HTMLInputElement).value).toBe('5,00')
    await user.clear(input)
    await user.type(input, '7')
    await user.type(screen.getByLabelText('Descrizione (facoltativa)'), 'mercato')
    await user.click(screen.getByRole('button', { name: 'Salva' }))

    expect(onDone).toHaveBeenCalled()
    expect(await screen.findByText('Movimento salvato')).toBeTruthy()
    expect(await db.transactions.get(id)).toEqual({ ...tx, amountCents: 700, note: 'mercato' })
  })

  it('elimina dopo la conferma, con il focus nella conferma e poi di ritorno', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const tx = (await db.transactions.get(id))!
    const { user, onDone, onDeleted } = setup(tx)

    const deleteButton = screen.getByRole('button', { name: 'Elimina' })
    await user.click(deleteButton)
    const dialog = screen.getByRole('dialog', { name: 'Eliminare questo movimento?' })
    expect(dialog.contains(document.activeElement)).toBe(true)

    await user.click(within(dialog).getByRole('button', { name: 'Annulla' }))
    expect(document.activeElement).toBe(deleteButton)
    expect(await db.transactions.count()).toBe(1)
    expect(screen.queryByText('Movimento eliminato')).toBeNull()

    await user.click(deleteButton)
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Elimina' }))
    // Il toast con "Annulla" lo mostra App (App.test.tsx)
    await vi.waitFor(() => expect(onDeleted).toHaveBeenCalledWith(tx))
    expect(onDone).not.toHaveBeenCalled()
    expect(await db.transactions.count()).toBe(0)
  })

  it('in aggiunta non mostra il pulsante Elimina', () => {
    setup()
    expect(screen.queryByRole('button', { name: 'Elimina' })).toBeNull()
  })

  // Bug: un doppio tocco su Salva aggiungeva due movimenti
  it('un doppio tocco su Salva aggiunge un solo movimento', async () => {
    const { user, onDone } = setup()
    await user.type(screen.getByLabelText('Importo (€)'), '12,50')
    await chooseCategory(user, 'Ristoranti')
    await user.dblClick(screen.getByRole('button', { name: 'Salva' }))

    await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(await db.transactions.count()).toBe(1)
  })

  it('Salva resta disattivato e grigio dopo il salvataggio', async () => {
    const { user, onDone } = setup()
    await user.type(screen.getByLabelText('Importo (€)'), '12,50')
    await chooseCategory(user, 'Ristoranti')
    const save = screen.getByRole('button', { name: 'Salva' }) as HTMLButtonElement
    await user.click(save)

    await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
    expect(save.disabled).toBe(true)
    expect(save.className).toContain('disabled:bg-text/12')
  })

  it('Elimina ha bordo e testo rossi, non è pieno e ha il cestino decorativo', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    setup((await db.transactions.get(id))!)
    const deleteButton = screen.getByRole('button', { name: 'Elimina' })
    expect(deleteButton.className).toContain('border-error')
    expect(deleteButton.className).toContain('text-error')
    expect(deleteButton.className).not.toContain('bg-error')
    expect(deleteButton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('un doppio tocco su Elimina nella conferma elimina una volta sola', async () => {
    const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
    const { user, onDeleted } = setup((await db.transactions.get(id))!)
    await user.click(screen.getByRole('button', { name: 'Elimina' }))
    await user.dblClick(within(screen.getByRole('dialog')).getByRole('button', { name: 'Elimina' }))

    await vi.waitFor(() => expect(onDeleted).toHaveBeenCalled())
    expect(onDeleted).toHaveBeenCalledTimes(1)
  })

  // Spec sounds, requisito "Suoni dei pulsanti"
  describe('suoni', () => {
    async function fillAndSave(user: ReturnType<typeof userEvent.setup>) {
      await user.type(screen.getByLabelText('Importo (€)'), '12,50')
      await chooseCategory(user, 'Ristoranti')
      await user.click(screen.getByRole('button', { name: 'Salva' }))
    }

    it('Salva riproduce il suono di salvataggio', async () => {
      const { user, onDone } = setup()
      await fillAndSave(user)
      await vi.waitFor(() => expect(playSound).toHaveBeenCalledExactlyOnceWith('save'))
      expect(onDone).toHaveBeenCalled()
    })

    it('Salva non riproduce suoni se il salvataggio è bloccato dalla validazione', async () => {
      const { user } = setup()
      await user.click(screen.getByRole('button', { name: 'Salva' }))
      await screen.findByText('Scegli una categoria.')
      expect(playSound).not.toHaveBeenCalled()
    })

    it('Elimina nella conferma riproduce il suono di eliminazione', async () => {
      const id = await db.transactions.add({ date: '2026-11-03', amountCents: 500, kind: 'expense', categoryId: 'groceries' })
      const { user } = setup((await db.transactions.get(id))!)
      await user.click(screen.getByRole('button', { name: 'Elimina' }))
      expect(playSound).not.toHaveBeenCalled()
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Elimina' }))
      await vi.waitFor(() => expect(playSound).toHaveBeenCalledExactlyOnceWith('delete'))
    })

    it('con i suoni disattivati Salva ed Elimina non riproducono suoni', async () => {
      await db.settings.put({ id: 'default', idealPct: { essentials: 30, pleasure: 20, savings: 50 }, soundsEnabled: false })
      const { user, onDone } = setup()
      await fillAndSave(user)
      await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
      cleanup()

      const id = (await db.transactions.toCollection().first())!.id
      const deleting = setup((await db.transactions.get(id))!)
      await deleting.user.click(screen.getByRole('button', { name: 'Elimina' }))
      await deleting.user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Elimina' }))
      await vi.waitFor(() => expect(deleting.onDeleted).toHaveBeenCalled())
      // La lettura delle impostazioni non blocca l'azione: si attende che sia finita
      await db.settings.get('default')
      expect(playSound).not.toHaveBeenCalled()
    })
  })

  // Spec transactions, requisito "Movimento in un mese chiuso"
  describe('movimento in un mese chiuso', () => {
    beforeEach(() => vi.setSystemTime(new Date(2026, 11, 14)))

    it('una spesa datata in novembre, già chiuso, mostra "Mese aggiornato"', async () => {
      const { user, onDone } = setup()
      await user.type(screen.getByLabelText('Importo (€)'), '50')
      await chooseCategory(user, 'Ristoranti')
      await chooseDate(user, 1, /28 novembre 2026/)
      await user.click(screen.getByRole('button', { name: 'Salva' }))

      await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
      expect(await screen.findByText('Movimento salvato. Mese aggiornato: novembre 2026')).toBeTruthy()
    })

    it('un\'entrata datata in novembre mostra lo stesso avviso, anche in modifica', async () => {
      const id = await db.transactions.add({ date: '2026-11-30', amountCents: 50000, kind: 'income', categoryId: 'extra' })
      const { user } = setup((await db.transactions.get(id))!)
      await user.click(screen.getByRole('button', { name: 'Salva' }))
      expect(await screen.findByText('Movimento salvato. Mese aggiornato: novembre 2026')).toBeTruthy()
    })

    it('un movimento nel mese corrente mostra solo "Movimento salvato"', async () => {
      const { user } = setup()
      await user.type(screen.getByLabelText('Importo (€)'), '50')
      await chooseCategory(user, 'Ristoranti')
      await user.click(screen.getByRole('button', { name: 'Salva' }))
      expect(await screen.findByText('Movimento salvato')).toBeTruthy()
      expect((await db.transactions.toArray())[0].date).toBe('2026-12-14')
    })
  })

  // Spec transactions, requisito "Nuova entrata dal riepilogo del mese"
  it('con il tipo iniziale Entrata parte da "Entrata", con le sole categorie delle entrate e il focus sull\'importo', async () => {
    const { user } = setup(undefined, 'income')
    expect((screen.getByRole('radio', { name: 'Entrata' }) as HTMLInputElement).checked).toBe(true)
    expect(document.activeElement).toBe(screen.getByLabelText('Importo (€)'))
    expect(categoryOptions(await openCategories(user))).toEqual(INCOME_CATEGORIES.map((c) => c.name))
  })

  it('senza tipo iniziale, come dal FAB, parte da "Spesa"', () => {
    setup()
    expect((screen.getByRole('radio', { name: 'Spesa' }) as HTMLInputElement).checked).toBe(true)
  })
})
