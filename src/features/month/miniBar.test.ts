import { describe, expect, it } from 'vitest'
import type { Bucket } from '@/config/categories'
import { miniBar } from '@/features/month/miniBar'

const PCT: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

function bar(income: number, essentials: number, pleasure: number, pct = PCT) {
  return miniBar({ incomeCents: income * 100, spentCents: { essentials: essentials * 100, pleasure: pleasure * 100 }, pct })
}

function expectBar(actual: ReturnType<typeof miniBar>, essentials: number, pleasure: number, over: number, alert: boolean) {
  expect(actual).not.toBeNull()
  expect(actual!.essentials).toBeCloseTo(essentials)
  expect(actual!.pleasure).toBeCloseTo(pleasure)
  expect(actual!.over).toBeCloseTo(over)
  expect(actual!.alert).toBe(alert)
}

describe('miniBar', () => {
  it('mese entro i budget: tratti lunghi quanto le spese, niente righe né avviso', () => {
    expectBar(bar(1000, 400, 200), 0.4, 0.2, 0, false)
  })

  it('risparmio intaccato: la spesa oltre Necessità + Desideri è a righe, con avviso', () => {
    // 500 + 400 su 1.000 con quote 50 + 30: il tratto a righe va dall'80% al 90%
    expectBar(bar(1000, 500, 400), 0.5, 0.3, 0.1, true)
  })

  it('spese oltre le entrate: la barra si ferma al 100%', () => {
    expectBar(bar(1000, 700, 500), 0.7, 0.1, 0.2, true)
  })

  it('Necessità oltre il suo budget ma entro la somma delle quote: avviso senza righe', () => {
    expectBar(bar(1000, 600, 100), 0.6, 0.1, 0, true)
  })

  it('percentuali 70 / 0 / 30: ogni spesa Desideri supera il budget, ma non intacca il risparmio', () => {
    expectBar(bar(1000, 300, 40, { essentials: 70, pleasure: 0, savings: 30 }), 0.3, 0.04, 0, true)
  })

  it('entrate a zero: nessuna barra', () => {
    expect(bar(0, 100, 50)).toBeNull()
  })
})
