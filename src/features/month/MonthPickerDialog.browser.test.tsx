// Screenshot del dialog "Vai al mese" in Chromium (npm run test:screenshots). jsdom non disegna:
// questi test controllano l'aspetto, i comportamenti sono in MonthPickerDialog.test.tsx.
// I mesi seguono il mockup openspec/mockups/0.8.0/1-mese.png.
import '@/index.css'
import { cleanup, render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import IconProvider from '@/components/IconProvider'
import { db, type Transaction } from '@/data/db'
import MonthPickerDialog from '@/features/month/MonthPickerDialog'

function tx(date: string, euros: number, categoryId: string, kind: Transaction['kind'] = 'expense') {
  return { date, amountCents: Math.round(euros * 100), kind, categoryId }
}

// Gennaio–giugno vuoti, luglio senza entrate, agosto e settembre oltre il budget, poi tre mesi entro i budget
const YEAR = [
  tx('2026-07-10', 50, 'housing'),
  ...(
    [
      ['08', 765, 778],
      ['09', 1000, 300],
      ['10', 600, 300],
      ['11', 700, 250],
      ['12', 808.7, 353.89],
    ] as const
  ).flatMap(([m, essentials, pleasure]) => [
    tx(`2026-${m}-01`, 1850, 'salary', 'income'),
    tx(`2026-${m}-10`, essentials, 'housing'),
    tx(`2026-${m}-12`, pleasure, 'restaurants'),
  ]),
]

function Shown() {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <MonthPickerDialog
      open
      month="2026-12"
      pct={{ essentials: 50, pleasure: 30, savings: 20 }}
      onSelect={() => {}}
      onClose={() => {}}
      returnFocusRef={ref}
    />
  )
}

async function shot() {
  render(
    <IconProvider>
      <Shown />
    </IconProvider>,
  )
  const dialog = page.getByRole('dialog', { name: 'Vai al mese' })
  // Dati arrivati: il nome di dicembre ha lo stato del mese
  await expect.element(page.getByRole('button', { name: /^Dicembre 2026:/ })).toBeInTheDocument()
  return dialog
}

beforeAll(async () => {
  await db.transactions.clear()
  await db.transactions.bulkAdd(YEAR as Transaction[])
})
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
])('MonthPickerDialog, screenshot, tema $theme', ({ theme, suffix }) => {
  beforeEach(() => {
    document.documentElement.dataset.theme = theme
  })

  it('360 px', async () => {
    await expect(await shot()).toMatchScreenshot(`360${suffix}`)
  })

  it('320 px', async () => {
    await page.viewport(320, 800)
    await expect(await shot()).toMatchScreenshot(`320${suffix}`)
  })

  // I testi sono in rem: il carattere ingrandito del telefono agisce sulla radice
  it('carattere al 200%: due colonne', async () => {
    document.documentElement.style.fontSize = '200%'
    await page.viewport(360, 2400)
    await expect(await shot()).toMatchScreenshot(`carattere-200${suffix}`)
  })
})
