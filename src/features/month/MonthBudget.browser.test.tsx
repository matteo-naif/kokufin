// Screenshot del riepilogo "Quanto resta" in Chromium (npm run test:screenshots). jsdom non disegna:
// questi test controllano l'aspetto, i comportamenti sono in MonthBudget.test.tsx.
// I casi seguono i mockup in openspec/mockups/0.8.0/.
import '@/index.css'
import { cleanup, render } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthBudget from '@/features/month/MonthBudget'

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

function shot(txs: Transaction[], { pct = PCT, closed = false, style = {} as CSSProperties } = {}) {
  render(
    <IconProvider>
      <main data-testid="budget" className="p-4" style={{ background: 'var(--color-bg)', ...style }}>
        <MonthBudget txs={txs} pct={pct} closed={closed} onAddIncome={() => {}} />
      </main>
    </IconProvider>,
  )
  return page.getByTestId('budget')
}

beforeEach(async () => {
  await page.viewport(360, 800)
})
afterEach(() => {
  cleanup()
  document.documentElement.style.fontSize = ''
})

// Ogni caso nei due temi: il tema scuro cambia solo i token, con data-theme su <html>
describe.each([
  { theme: 'light', suffix: '' },
  { theme: 'dark', suffix: '-scuro' },
])('MonthBudget, screenshot, tema $theme', ({ theme, suffix }) => {
  beforeEach(() => {
    document.documentElement.dataset.theme = theme
  })

  it('mese aperto', async () => {
    await expect(shot(month(1850, 808.7, 353.89))).toMatchScreenshot(`mese-aperto${suffix}`)
  })

  it('oltre il budget, a mese chiuso', async () => {
    await expect(shot(month(1850, 765, 778), { closed: true })).toMatchScreenshot(`oltre-il-budget${suffix}`)
  })

  // La tacca coincide con la fine del riempimento: l'alone la tiene visibile
  it('budget finito', async () => {
    await expect(shot(month(1850, 700, 555))).toMatchScreenshot(`budget-finito${suffix}`)
  })

  it('entrate insufficienti', async () => {
    await expect(shot(month(1850, 1500, 100))).toMatchScreenshot(`entrate-insufficienti${suffix}`)
  })

  it('spese oltre le entrate', async () => {
    await expect(shot(month(1850, 1300, 700))).toMatchScreenshot(`spese-oltre-le-entrate${suffix}`)
  })

  it('senza entrate', async () => {
    await expect(shot(month(0, 584.3, 17))).toMatchScreenshot(`senza-entrate${suffix}`)
  })

  it('budget allo 0%', async () => {
    await expect(shot(month(1000, 300, 40), { pct: { essentials: 70, pleasure: 0, savings: 30 } })).toMatchScreenshot(`budget-0${suffix}`)
  })

  it('importi grandi', async () => {
    await expect(shot(month(125000, 98765.43, 45678.9))).toMatchScreenshot(`importi-grandi${suffix}`)
  })

  it('320 px con importi grandi', async () => {
    await page.viewport(320, 800)
    await expect(shot(month(125000, 98765.43, 45678.9))).toMatchScreenshot(`320-importi-grandi${suffix}`)
  })

  // I testi sono in rem: il carattere ingrandito del telefono agisce sulla radice
  it('carattere al 200%', async () => {
    document.documentElement.style.fontSize = '200%'
    await page.viewport(360, 1800)
    await expect(shot(month(1850, 1500, 100))).toMatchScreenshot(`carattere-200${suffix}`)
  })

  it('scala di grigi con oltre il budget e Risparmio negativo', async () => {
    await expect(shot(month(1850, 1300, 700), { style: { filter: 'grayscale(1)' } })).toMatchScreenshot(`scala-di-grigi${suffix}`)
  })
})
