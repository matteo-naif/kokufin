import { describe, expect, it } from 'vitest'
import type { Bucket } from '@/config/categories'
import { barRows } from '@/features/month/bars'

const PCT_50_30_20: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

/** Righe delle barre da importi in euro. */
function rows(income: number, essentials: number, pleasure: number, pct = PCT_50_30_20) {
  return barRows({ incomeCents: income * 100, spentCents: { essentials: essentials * 100, pleasure: pleasure * 100 }, pct })
}

describe('barRows', () => {
  it('mockup 1: tutto entro gli obiettivi, Risparmio sopra', () => {
    const r = rows(1000, 100, 100)
    expect(r.essentials).toEqual({ amountCents: 10000, targetCents: 50000, bar: 0.1, box: 0.5, overflow: false, status: { kind: 'left', cents: 40000 } })
    expect(r.pleasure).toEqual({ amountCents: 10000, targetCents: 30000, bar: 0.1, box: 0.3, overflow: false, status: { kind: 'left', cents: 20000 } })
    expect(r.savings).toEqual({ amountCents: 80000, targetCents: 20000, bar: 0.8, box: 0.2, overflow: false, status: { kind: 'above', cents: 60000 } })
    expect(r.overIncomeCents).toBe(0)
  })

  it('mockup 2: Necessità sforata, Desideri limitati dai soldi rimasti, Risparmio sotto con barra', () => {
    const r = rows(1000, 900, 0)
    expect(r.essentials.status).toEqual({ kind: 'over', cents: 40000 })
    expect(r.essentials.bar).toBe(0.9)
    // Non 300 €: restano solo 100 € di entrate
    expect(r.pleasure.status).toEqual({ kind: 'left', cents: 10000 })
    expect(r.savings.status).toEqual({ kind: 'below', cents: 10000 })
    expect(r.savings.amountCents).toBe(10000)
    expect(r.savings.bar).toBe(0.1)
  })

  it('mockup 4: nessuna spesa, barra del Risparmio piena senza sfumatura', () => {
    const r = rows(1000, 0, 0)
    expect(r.savings.status).toEqual({ kind: 'above', cents: 80000 })
    expect(r.savings.bar).toBe(1)
    expect(r.savings.overflow).toBe(false)
    expect(r.essentials.status).toEqual({ kind: 'left', cents: 50000 })
    expect(r.pleasure.status).toEqual({ kind: 'left', cents: 30000 })
  })

  it('mockup 5: categorie oltre le entrate, barre ferme al 100% con sfumatura', () => {
    const r = rows(1000, 1200, 1200)
    expect(r.essentials).toMatchObject({ bar: 1, overflow: true, status: { kind: 'over', cents: 70000 } })
    expect(r.pleasure).toMatchObject({ bar: 1, overflow: true, status: { kind: 'over', cents: 90000 } })
    expect(r.savings).toMatchObject({ amountCents: -140000, bar: 0, overflow: false, status: { kind: 'below', cents: 160000 } })
    expect(r.overIncomeCents).toBe(140000)
  })

  it('mockup 6: spese oltre le entrate, Risparmio negativo senza barra', () => {
    const r = rows(1000, 800, 800)
    expect(r.essentials).toMatchObject({ bar: 0.8, overflow: false, status: { kind: 'over', cents: 30000 } })
    expect(r.savings).toMatchObject({ amountCents: -60000, bar: 0, status: { kind: 'below', cents: 80000 } })
    // Stesso calcolo: l'avviso delle Entrate è il Risparmio negativo cambiato di segno
    expect(r.overIncomeCents).toBe(-r.savings.amountCents)
  })

  it('speso uguale all\'obiettivo: restano zero, non sforato', () => {
    expect(rows(1000, 500, 0).essentials.status).toEqual({ kind: 'left', cents: 0 })
  })

  it('Risparmio uguale all\'obiettivo: obiettivo raggiunto', () => {
    expect(rows(1000, 500, 300).savings.status).toEqual({ kind: 'reached' })
  })

  it('Risparmio a zero sotto l\'obiettivo: mancano, senza barra', () => {
    const r = rows(1000, 500, 500)
    expect(r.savings).toMatchObject({ amountCents: 0, bar: 0, status: { kind: 'below', cents: 20000 } })
  })

  it('obiettivo allo 0%: riquadro largo zero e restano zero', () => {
    const r = rows(1000, 0, 0, { essentials: 70, pleasure: 0, savings: 30 })
    expect(r.pleasure).toMatchObject({ box: 0, targetCents: 0, status: { kind: 'left', cents: 0 } })
  })

  it('Risparmio allo 0% e risparmio a zero: obiettivo raggiunto', () => {
    const r = rows(1000, 700, 300, { essentials: 70, pleasure: 30, savings: 0 })
    expect(r.savings.status).toEqual({ kind: 'reached' })
  })

  it('barra uguale alle entrate: piena senza sfumatura', () => {
    expect(rows(1000, 1000, 0).essentials).toMatchObject({ bar: 1, overflow: false })
  })

  it('entrata extra: la barra si accorcia, il riquadro resta alla sua percentuale', () => {
    expect(rows(2000, 500, 0).essentials).toMatchObject({ bar: 0.25, box: 0.5 })
    expect(rows(2500, 500, 0).essentials).toMatchObject({ bar: 0.2, box: 0.5, targetCents: 125000 })
  })
})
