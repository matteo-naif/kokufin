import { describe, expect, it } from 'vitest'
import type { Bucket } from '@/config/categories'
import { budgetRows } from '@/features/month/budget'

const PCT_50_30_20: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

const cents = (euros: number) => Math.round(euros * 100)

/** Righe del riepilogo da importi in euro. */
function rows(income: number, essentials: number, pleasure: number, pct = PCT_50_30_20) {
  return budgetRows({ incomeCents: cents(income), spentCents: { essentials: cents(essentials), pleasure: cents(pleasure) }, pct })
}

describe('budgetRows', () => {
  it('mese aperto del prototipo: resti entro il budget, Risparmio sopra l\'obiettivo', () => {
    const r = rows(1850, 808.7, 353.89)
    expect(r.essentials).toMatchObject({ spentCents: 80870, budgetCents: 92500, status: { kind: 'left', cents: 11630, roomCents: 11630 }, striped: 0, tick: 0.5 })
    expect(r.essentials.solid).toBeCloseTo(808.7 / 1850)
    expect(r.pleasure).toMatchObject({ spentCents: 35389, budgetCents: 55500, status: { kind: 'left', cents: 20111, roomCents: 20111 }, striped: 0, tick: 0.3 })
    expect(r.pleasure.solid).toBeCloseTo(353.89 / 1850)
    expect(r.savings).toEqual({ cents: 68741, targetCents: 37000, status: { kind: 'above', cents: 31741 } })
    expect(r.overIncomeCents).toBe(0)
  })

  it('tutti e due oltre il budget: pieno fino alla tacca, righe oltre, Risparmio negativo', () => {
    const r = rows(1850, 1300, 700)
    expect(r.essentials.status).toEqual({ kind: 'over', cents: 37500 })
    expect(r.essentials.solid).toBe(0.5)
    expect(r.essentials.striped).toBeCloseTo(375 / 1850)
    expect(r.pleasure.status).toEqual({ kind: 'over', cents: 14500 })
    expect(r.pleasure.solid).toBeCloseTo(0.3)
    expect(r.pleasure.striped).toBeCloseTo(145 / 1850)
    expect(r.savings).toEqual({ cents: -15000, targetCents: 37000, status: { kind: 'below', cents: 52000 } })
    // Stesso calcolo: l'avviso delle Entrate è il Risparmio negativo cambiato di segno
    expect(r.overIncomeCents).toBe(15000)
  })

  it('entrate che non coprono il budget: il resto è quello delle entrate, il budget rimasto resta noto', () => {
    const r = rows(1850, 1500, 100)
    expect(r.pleasure.status).toEqual({ kind: 'left', cents: 25000, roomCents: 45500 })
    expect(r.essentials.status).toEqual({ kind: 'over', cents: 57500 })
  })

  it('entrate finite: resto zero con budget ancora disponibile', () => {
    const r = rows(1000, 900, 100)
    expect(r.pleasure.status).toEqual({ kind: 'left', cents: 0, roomCents: 20000 })
  })

  it('speso uguale al budget: resto zero, non oltre, niente righe', () => {
    const r = rows(1850, 925, 0)
    expect(r.essentials).toMatchObject({ status: { kind: 'left', cents: 0, roomCents: 0 }, solid: 0.5, striped: 0, tick: 0.5 })
  })

  it('budget allo 0% con spese: tutta la spesa è oltre il budget', () => {
    const r = rows(1000, 300, 40, { essentials: 70, pleasure: 0, savings: 30 })
    expect(r.pleasure).toMatchObject({ budgetCents: 0, status: { kind: 'over', cents: 4000 }, solid: 0, tick: 0 })
    expect(r.pleasure.striped).toBeCloseTo(0.04)
  })

  it('budget allo 0% senza spese: resto zero, niente barra', () => {
    const r = rows(1000, 300, 0, { essentials: 70, pleasure: 0, savings: 30 })
    expect(r.pleasure).toEqual({ spentCents: 0, budgetCents: 0, status: { kind: 'left', cents: 0, roomCents: 0 }, solid: 0, striped: 0, tick: 0 })
  })

  it('spese oltre le entrate: le frazioni si fermano a 1', () => {
    const r = rows(1000, 1200, 1200)
    expect(r.essentials).toMatchObject({ solid: 0.5, striped: 0.5 })
    expect(r.pleasure.solid).toBeCloseTo(0.3)
    expect(r.pleasure.striped).toBeCloseTo(0.7)
    expect(r.savings.cents).toBe(-140000)
    expect(r.overIncomeCents).toBe(140000)
  })

  it('Risparmio uguale all\'obiettivo: obiettivo raggiunto', () => {
    expect(rows(1000, 500, 300).savings.status).toEqual({ kind: 'reached' })
  })

  it('Risparmio allo 0% e risparmio a zero: obiettivo raggiunto', () => {
    expect(rows(1000, 700, 300, { essentials: 70, pleasure: 30, savings: 0 }).savings.status).toEqual({ kind: 'reached' })
  })

  it('entrata extra: il riempimento si accorcia, la tacca resta alla sua percentuale', () => {
    expect(rows(2000, 500, 0).essentials).toMatchObject({ solid: 0.25, tick: 0.5 })
    expect(rows(2500, 500, 0).essentials).toMatchObject({ solid: 0.2, tick: 0.5, budgetCents: 125000 })
  })
})
