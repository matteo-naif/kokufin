// Screenshot dei casi limite del waffle in Chromium (npm run test:screenshots). jsdom non disegna:
// questi test controllano l'aspetto, i comportamenti sono in MonthWaffle.test.tsx.
import '@/index.css'
import { cleanup, render } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthWaffle from '@/features/month/MonthWaffle'

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

let nextId = 1
function tx(euros: number, categoryId: string, kind: Transaction['kind'] = 'expense'): Transaction {
  return { id: nextId++, date: '2026-11-10', amountCents: Math.round(euros * 100), kind, categoryId }
}

function month(income: number, essentials: number, pleasure: number): Transaction[] {
  return [
    ...(income ? [tx(income, 'salary', 'income')] : []),
    ...(essentials ? [tx(essentials, 'housing')] : []),
    ...(pleasure ? [tx(pleasure, 'restaurants')] : []),
  ]
}

// Il tema scuro dell'app non esiste ancora (change dark-theme): qui si simula con la classe .dark,
// uno sfondo scuro e il testo chiaro, solo per vedere i token scuri del waffle
const DARK: CSSProperties = { '--color-bg': '#1f1a16', background: '#1f1a16', color: '#f7f3ee' } as CSSProperties

function shot(txs: Transaction[], { closed = false, pct = PCT, dark = false } = {}) {
  render(
    <IconProvider>
      <main data-testid="waffle" className={`p-4 ${dark ? 'dark' : ''}`} style={dark ? DARK : { background: '#fff' }}>
        <MonthWaffle txs={txs} pct={pct} closed={closed} onAddIncome={() => {}} />
      </main>
    </IconProvider>,
  )
  return page.getByTestId('waffle')
}

beforeEach(async () => {
  await page.viewport(360, 1200)
})
afterEach(cleanup)

describe('MonthWaffle, screenshot', () => {
  it('inizio mese', async () => {
    await expect(shot(month(2000, 0, 0))).toMatchScreenshot('inizio-mese')
  })

  it('mese chiuso in regola', async () => {
    await expect(shot(month(2000, 900, 500), { closed: true })).toMatchScreenshot('mese-chiuso-in-regola')
  })

  it('cascata Necessità → Desideri → Risparmio', async () => {
    await expect(shot(month(2000, 1300, 500))).toMatchScreenshot('cascata')
  })

  it('ritorno all\'inizio della griglia', async () => {
    await expect(shot(month(2000, 200, 1700))).toMatchScreenshot('ritorno-inizio-griglia')
  })

  it('oltre le entrate entro una riga', async () => {
    await expect(shot(month(2000, 1500, 600))).toMatchScreenshot('oltre-entrate-5')
  })

  it('oltre le entrate per più di una riga', async () => {
    await expect(shot(month(2000, 1800, 600))).toMatchScreenshot('oltre-entrate-20')
  })

  it('spesa minore di una casella', async () => {
    await expect(shot(month(2000, 5, 0))).toMatchScreenshot('spesa-minore-di-una-casella')
  })

  it('entrate a zero', async () => {
    await expect(shot(month(0, 120, 0))).toMatchScreenshot('entrate-zero')
  })

  it('percentuali 35 / 25 / 40', async () => {
    await expect(shot(month(2000, 600, 300), { pct: { essentials: 35, pleasure: 25, savings: 40 } })).toMatchScreenshot('percentuali-35-25-40')
  })

  it('tema scuro con sforamento di Necessità', async () => {
    await expect(shot(month(2000, 1300, 500), { dark: true })).toMatchScreenshot('tema-scuro')
  })

  // Bug: sui telefoni larghi la griglia restava a 20 rem, più stretta delle righe di testo
  it('cascata a 412 px: la griglia è larga quanto il testo', async () => {
    await page.viewport(412, 1200)
    await expect(shot(month(2000, 1300, 500))).toMatchScreenshot('cascata-412')
  })

  it('cascata a 320 px', async () => {
    await page.viewport(320, 1200)
    await expect(shot(month(2000, 1300, 500))).toMatchScreenshot('cascata-320')
  })
})
