import { db, type Transaction } from '@/data/db'
import { monthOf, shiftMonth, today } from '@/lib/dates'

/** Giorno del mese (al massimo 28, così esiste anche a febbraio), centesimi, categoria, descrizione. */
type Row = [day: number, amountCents: number, categoryId: string, note?: string]

interface SampleMonth {
  income: Row[]
  expenses: Row[]
}

/** Spese uguali in tutti i mesi. */
const FIXED_EXPENSES: Row[] = [
  [2, 55000, 'housing', 'Affitto'],
  [3, 3500, 'transport', 'Abbonamento autobus'],
  [5, 2790, 'phone-internet'],
  [6, 1299, 'subscriptions', 'Film e serie'],
]

// Il primo giorno del mese c'è solo lo stipendio
const SALARY: Row = [1, 185000, 'salary']

/** Dal mese più vecchio a quello corrente. */
const MONTHS: SampleMonth[] = [
  {
    income: [SALARY],
    expenses: [
      [4, 6240, 'groceries'],
      [7, 2850, 'restaurants', 'Pizza con gli amici'],
      [11, 4875, 'groceries', 'Mercato'],
      [12, 7430, 'utilities', 'Luce'],
      [14, 1700, 'entertainment', 'Cinema'],
      [18, 7120, 'groceries'],
      [25, 5510, 'groceries'],
    ],
  },
  // Senza entrate
  {
    income: [],
    expenses: [
      [8, 5830, 'groceries'],
      [13, 1650, 'health', 'Farmacia'],
      [16, 2400, 'restaurants'],
      [22, 6490, 'groceries'],
    ],
  },
  // Desideri oltre il budget
  {
    income: [SALARY],
    expenses: [
      [4, 5960, 'groceries'],
      [10, 38000, 'travel', 'Fine settimana a Firenze'],
      [12, 6820, 'utilities', 'Luce'],
      [15, 8400, 'restaurants', 'Cena di compleanno'],
      [19, 7340, 'groceries'],
      [21, 11990, 'clothing', 'Scarpe'],
      [26, 4580, 'groceries', 'Mercato'],
    ],
  },
  {
    income: [SALARY, [17, 12000, 'extra', 'Vendita della vecchia bici']],
    expenses: [
      [5, 6610, 'groceries'],
      [9, 3500, 'gifts', 'Libro per Anna'],
      [12, 8150, 'utilities', 'Gas'],
      [16, 5290, 'groceries'],
      [20, 3200, 'restaurants'],
      [24, 7080, 'groceries'],
    ],
  },
  // Necessità oltre il budget
  {
    income: [SALARY],
    expenses: [
      [4, 6370, 'groceries'],
      [9, 41200, 'insurance', "Assicurazione dell'auto"],
      [12, 13860, 'utilities', 'Luce e gas'],
      [15, 9000, 'health', 'Dentista'],
      [18, 7450, 'groceries'],
      [23, 2600, 'entertainment', 'Teatro'],
      [27, 5120, 'groceries'],
    ],
  },
  {
    income: [SALARY, [10, 4500, 'refunds', 'Rimborso del treno']],
    expenses: [
      [4, 5890, 'groceries'],
      [8, 3400, 'restaurants', 'Pranzo della domenica'],
      [12, 7960, 'utilities', 'Luce'],
      [15, 6720, 'groceries'],
      [18, 4500, 'clothing', 'Maglione'],
      [22, 2200, 'entertainment', 'Museo'],
      [26, 5340, 'groceries', 'Mercato'],
    ],
  },
]

/** Movimenti finti su sei mesi, l'ultimo dei quali è quello di `todayIso`, senza date future. */
export function sampleTransactions(todayIso = today()): Omit<Transaction, 'id'>[] {
  return MONTHS.flatMap(({ income, expenses }, i) => {
    const month = shiftMonth(monthOf(todayIso), i + 1 - MONTHS.length)
    const toTransactions = (rows: Row[], kind: Transaction['kind']) =>
      rows.map(([day, amountCents, categoryId, note]) => ({
        date: `${month}-${String(day).padStart(2, '0')}`,
        amountCents,
        kind,
        categoryId,
        ...(note && { note }),
      }))
    return [...toTransactions(income, 'income'), ...toTransactions([...FIXED_EXPENSES, ...expenses], 'expense')]
  }).filter((t) => t.date <= todayIso)
}

/** Sostituisce tutti i movimenti con quelli di esempio, in un'unica transazione del database; le impostazioni restano. */
export function loadSampleData(): Promise<void> {
  return db.transaction('rw', db.transactions, async () => {
    await db.transactions.clear()
    await db.transactions.bulkAdd(sampleTransactions())
  })
}
