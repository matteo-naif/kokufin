// Screenshot delle barre del mese in Chromium (npm run test:screenshots). jsdom non disegna:
// questi test controllano l'aspetto, i comportamenti sono in MonthBars.test.tsx.
// I primi sei casi sono i mockup in openspec/mockups/budget-bars/.
import '@/index.css'
import { cleanup, render } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import IconProvider from '@/components/IconProvider'
import type { Bucket } from '@/config/categories'
import type { Transaction } from '@/data/db'
import MonthBars from '@/features/month/MonthBars'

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

function shot(txs: Transaction[], { pct = PCT, style = {} as CSSProperties } = {}) {
  render(
    <IconProvider>
      <main data-testid="bars" className="p-4" style={{ background: '#fff', ...style }}>
        <MonthBars txs={txs} pct={pct} onAddIncome={() => {}} />
      </main>
    </IconProvider>,
  )
  return page.getByTestId('bars')
}

beforeEach(async () => {
  await page.viewport(360, 800)
})
afterEach(() => {
  cleanup()
  document.documentElement.style.fontSize = ''
})

describe('MonthBars, screenshot', () => {
  it('mockup 1: sotto budget', async () => {
    await expect(shot(month(1000, 100, 100))).toMatchScreenshot('1-sotto-budget')
  })

  it('mockup 2: sforamento di Necessità', async () => {
    await expect(shot(month(1000, 900, 0))).toMatchScreenshot('2-sforamento-necessita')
  })

  it('mockup 3: senza entrate', async () => {
    await expect(shot(month(0, 100, 0))).toMatchScreenshot('3-senza-entrate')
  })

  it('mockup 4: nessuna spesa', async () => {
    await expect(shot(month(1000, 0, 0))).toMatchScreenshot('4-nessuna-spesa')
  })

  it('mockup 5: categorie oltre le entrate', async () => {
    await expect(shot(month(1000, 1200, 1200))).toMatchScreenshot('5-categorie-oltre-le-entrate')
  })

  it('mockup 6: spese oltre le entrate', async () => {
    await expect(shot(month(1000, 800, 800))).toMatchScreenshot('6-spese-oltre-le-entrate')
  })

  it('barra uguale alle entrate, senza sfumatura', async () => {
    await expect(shot(month(1000, 1000, 0))).toMatchScreenshot('barra-uguale-alle-entrate')
  })

  it('percentuali 70 / 0 / 30', async () => {
    await expect(shot(month(1000, 300, 0), { pct: { essentials: 70, pleasure: 0, savings: 30 } })).toMatchScreenshot('percentuali-70-0-30')
  })

  it('320 px con sforamento', async () => {
    await page.viewport(320, 800)
    await expect(shot(month(1000, 900, 0))).toMatchScreenshot('320-sforamento')
  })

  // I testi sono in rem: il carattere ingrandito del telefono agisce sulla radice
  it('carattere al 200%', async () => {
    document.documentElement.style.fontSize = '200%'
    await page.viewport(360, 1600)
    await expect(shot(month(1000, 1200, 1200))).toMatchScreenshot('carattere-200')
  })

  it('scala di grigi con sforamento e Risparmio negativo', async () => {
    await expect(shot(month(1000, 800, 800), { style: { filter: 'grayscale(1)' } })).toMatchScreenshot('scala-di-grigi')
  })
})
