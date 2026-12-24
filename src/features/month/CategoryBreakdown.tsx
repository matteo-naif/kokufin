import { CaretDownIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import CategoryIcon from '@/components/CategoryIcon'
import { BUCKETS, CATEGORY_NAME } from '@/config/categories'
import type { Transaction } from '@/data/db'
import { categoryRanking, shareLabel } from '@/features/month/summary'
import { monthLabel } from '@/lib/dates'
import { formatCents } from '@/lib/money'

interface Props {
  txs: Transaction[] // movimenti del mese
  month: string // YYYY-MM
}

/** Categorie visibili prima di aprire le altre. */
const TOP = 5

const BUCKET_NAME = new Map(BUCKETS.map((b) => [b.id, b.name]))

/**
 * Spese per categoria: una sola classifica, dalla più alta, con importo e percentuale sul totale speso.
 * Niente barre: con un solo elenco ordinato la lunghezza ripeterebbe l'ordine (design.md, "Regole per i grafici").
 */
export default function CategoryBreakdown({ txs, month }: Props) {
  const [open, setOpen] = useState(false)
  // Cambiando mese l'elenco si richiude: stato aggiornato durante il render, senza un effetto
  const [shownMonth, setShownMonth] = useState(month)
  if (month !== shownMonth) {
    setShownMonth(month)
    setOpen(false)
  }
  const ranking = categoryRanking(txs)
  const spent = ranking.reduce((sum, r) => sum + r.cents, 0)

  if (spent === 0) return <p className="text-text-secondary">Nessuna spesa a {monthLabel(month)}.</p>

  const rest = ranking.slice(TOP)
  // Percentuale delle altre sulla loro somma, non sommando gli arrotondamenti delle singole righe
  const restCents = rest.reduce((sum, r) => sum + r.cents, 0)
  const visible = open ? ranking : ranking.slice(0, TOP)

  return (
    <section aria-labelledby="breakdown-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="breakdown-title" className="text-xl font-bold">
          Hai speso {formatCents(spent)}
        </h2>
        <p className="text-sm text-text-secondary">
          In {ranking.length} {ranking.length === 1 ? 'categoria' : 'categorie'}. Percentuali sul totale speso.
        </p>
      </div>

      <ul aria-label="Spese per categoria" className="flex flex-col divide-y divide-separator border-t border-separator">
        {visible.map((r) => (
          <li key={r.categoryId} className="flex items-center gap-4 py-3">
            <CategoryIcon id={r.categoryId} size={44} />
            <Columns
              left={CATEGORY_NAME.get(r.categoryId)}
              leftNote={BUCKET_NAME.get(r.bucket)}
              right={formatCents(r.cents)}
              rightNote={shareLabel(r.cents, spent)}
            />
          </li>
        ))}
        {rest.length > 0 && (
          <li>
            {/* Lo stesso pulsante nei due stati: le righe nuove compaiono sopra e il focus resta qui */}
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="flex min-h-11 w-full items-center gap-4 py-3 text-left"
            >
              {/* Colonna larga quanto le icone: il testo si allinea ai nomi delle categorie */}
              <span className="flex w-11 shrink-0 justify-center">
                <CaretDownIcon className={open ? 'rotate-180' : ''} />
              </span>
              {open ? (
                <span className="flex-1 font-semibold">Mostra solo le prime {TOP}</span>
              ) : (
                <Columns
                  left={rest.length === 1 ? "Un'altra categoria" : `Altre ${rest.length} categorie`}
                  right={formatCents(restCents)}
                  rightNote={shareLabel(restCents, spent)}
                />
              )}
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}

/** Nome con la nota sotto a sinistra, importo con la percentuale sotto a destra. */
function Columns({ left, leftNote, right, rightNote }: { left?: string; leftNote?: string; right: string; rightNote: string }) {
  return (
    <>
      {/* min-w-0: un nome lungo va a capo e non spinge l'importo fuori dallo schermo */}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold wrap-break-word">{left}</span>
        {leftNote && (
          <>
            {' '}
            <span className="text-sm text-text-tertiary">{leftNote}</span>
          </>
        )}
      </span>
      {/* Gli spazi separano le parti nel testo letto dallo screen reader */}{' '}
      <span className="flex flex-col items-end text-right">
        <span className="font-semibold whitespace-nowrap">{right}</span>{' '}
        <span className="text-sm text-text-tertiary">{rightNote}</span>
      </span>
    </>
  )
}
