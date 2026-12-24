import {
  AirplaneIcon,
  ArrowsClockwiseIcon,
  ArrowUUpLeftIcon,
  BriefcaseIcon,
  BusIcon,
  CoinsIcon,
  FirstAidKitIcon,
  ForkKnifeIcon,
  GiftIcon,
  HouseIcon,
  LightningIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  TicketIcon,
  TShirtIcon,
  WifiHighIcon,
  type Icon,
} from '@phosphor-icons/react'

// Gli id non si cambiano mai: i movimenti salvati li usano come riferimento.
// I name si possono modificare liberamente.

export type Bucket = 'essentials' | 'pleasure' | 'savings'

/** Bucket a cui appartengono le categorie di spesa. Risparmi non si registra: si calcola. */
export type SpendingBucket = Exclude<Bucket, 'savings'>

/** Bucket nell'ordine in cui compaiono, con il nome mostrato all'utente. */
export const BUCKETS: { id: Bucket; name: string }[] = [
  { id: 'essentials', name: 'Necessità' },
  { id: 'pleasure', name: 'Desideri' },
  { id: 'savings', name: 'Risparmio' },
]

/** Bucket delle spese, senza Risparmi: Risparmi non ha categorie, si calcola dalle entrate. */
export const SPENDING_BUCKETS = BUCKETS.filter((b): b is { id: SpendingBucket; name: string } => b.id !== 'savings')

export interface Category {
  id: string
  name: string
  icon: Icon // fissa per ogni categoria, come l'id: non va nei dati salvati
}

interface ExpenseCategory extends Category {
  bucket: SpendingBucket
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'housing', name: 'Casa (affitto/mutuo)', bucket: 'essentials', icon: HouseIcon },
  { id: 'utilities', name: 'Bollette', bucket: 'essentials', icon: LightningIcon },
  { id: 'groceries', name: 'Spesa alimentare', bucket: 'essentials', icon: ShoppingCartIcon },
  { id: 'transport', name: 'Trasporti', bucket: 'essentials', icon: BusIcon },
  { id: 'health', name: 'Salute', bucket: 'essentials', icon: FirstAidKitIcon },
  { id: 'phone-internet', name: 'Telefono e internet', bucket: 'essentials', icon: WifiHighIcon },
  { id: 'insurance', name: 'Assicurazioni', bucket: 'essentials', icon: ShieldCheckIcon },

  { id: 'restaurants', name: 'Ristoranti', bucket: 'pleasure', icon: ForkKnifeIcon },
  { id: 'entertainment', name: 'Svago', bucket: 'pleasure', icon: TicketIcon },
  { id: 'travel', name: 'Viaggi', bucket: 'pleasure', icon: AirplaneIcon },
  { id: 'clothing', name: 'Abbigliamento', bucket: 'pleasure', icon: TShirtIcon },
  { id: 'subscriptions', name: 'Abbonamenti', bucket: 'pleasure', icon: ArrowsClockwiseIcon },
  { id: 'gifts', name: 'Regali', bucket: 'pleasure', icon: GiftIcon },
]

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Stipendio', icon: BriefcaseIcon },
  { id: 'extra', name: 'Entrate extra', icon: CoinsIcon },
  { id: 'refunds', name: 'Rimborsi', icon: ArrowUUpLeftIcon },
]

export const CATEGORY_NAME = new Map([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => [c.id, c.name]))

export const CATEGORY_ICON = new Map([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => [c.id, c.icon]))

/** Bucket di ogni categoria di spesa. Le categorie delle entrate non hanno bucket. */
export const CATEGORY_BUCKET = new Map(EXPENSE_CATEGORIES.map((c) => [c.id, c.bucket]))
