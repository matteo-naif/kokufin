import { describe, expect, it } from 'vitest'
import type { Bucket } from '@/config/categories'
import { assignSquares, EPS, type WaffleLayout, zoneTexts } from '@/features/month/waffle'

const PCT_50_30_20: Record<Bucket, number> = { essentials: 50, pleasure: 30, savings: 20 }

function layout(income: number, essentials: number, pleasure: number, pct = PCT_50_30_20) {
  return assignSquares({ incomeCents: income * 100, spentCents: { essentials: essentials * 100, pleasure: pleasure * 100 }, pct })
}

/** Riempimento di una casella in una lettera: '.' vuoto, 'E'/'P' zona propria, 'e'/'p' sforamento; più segmenti si concatenano. */
function code(l: WaffleLayout, i: number): string {
  const segs = l.squares[i].segments
  if (segs.length === 0) return '.'
  return segs.map((s) => (s.bucket === 'essentials' ? 'E' : 'P')[s.invading ? 'toLowerCase' : 'toUpperCase']()).join('')
}

/** Codici delle caselle da `from` a `to` compresi, con indici da 0. */
function codes(l: WaffleLayout, from: number, to: number): string[] {
  return Array.from({ length: to - from + 1 }, (_, k) => code(l, from + k))
}

function same(l: WaffleLayout, from: number, to: number, c: string) {
  expect(codes(l, from, to)).toEqual(Array(to - from + 1).fill(c))
}

function full(l: WaffleLayout, from: number, to: number) {
  for (let i = from; i <= to; i++) expect(l.squares[i].segments.reduce((sum, s) => sum + s.amount, 0)).toBeCloseTo(1, 9)
}

function units(l: WaffleLayout) {
  return l.squares.reduce((sum, q) => sum + q.segments.reduce((s, seg) => s + seg.amount, 0), 0)
}

describe('assignSquares', () => {
  it('inizio mese: 100 caselle vuote e il valore della casella', () => {
    const l = layout(2000, 0, 0)
    expect(l.squares).toHaveLength(100)
    same(l, 0, 99, '.')
    expect(l.squareValueCents).toBe(2000)
    expect(l.spentUnits).toBe(0)
    expect(l.remainingUnits).toBe(100)
    expect(l.overIncomeUnits).toBe(0)
  })

  it('zone contigue nell\'ordine Necessità, Desideri, Risparmio, grandi quanto la percentuale', () => {
    expect(layout(2000, 0, 0).zones).toEqual([
      { bucket: 'essentials', start: 0, size: 50 },
      { bucket: 'pleasure', start: 50, size: 30 },
      { bucket: 'savings', start: 80, size: 20 },
    ])
    expect(layout(2000, 0, 0, { essentials: 35, pleasure: 25, savings: 40 }).zones.map((z) => [z.start, z.size])).toEqual([[0, 35], [35, 25], [60, 40]])
    expect(layout(2000, 0, 0, { essentials: 70, pleasure: 0, savings: 30 }).zones.map((z) => [z.start, z.size])).toEqual([[0, 70], [70, 0], [70, 30]])
    const l = layout(2000, 0, 0)
    expect([l.squares[0].zone, l.squares[49].zone, l.squares[50].zone, l.squares[79].zone, l.squares[80].zone]).toEqual(['essentials', 'essentials', 'pleasure', 'pleasure', 'savings'])
  })

  it('spesa minore di una casella: un segmento da un quarto nel prima casella', () => {
    const l = layout(2000, 5, 0)
    expect(l.squares[0].segments).toEqual([{ bucket: 'essentials', amount: 0.25, invading: false }])
    same(l, 1, 99, '.')
    expect(l.remainingUnits).toBeCloseTo(99.75, 9)
  })

  it('le zone partono dal loro prima casella: Necessità dalla casella 1, Desideri dal 51', () => {
    const l = layout(2000, 100, 60)
    same(l, 0, 4, 'E')
    same(l, 5, 49, '.')
    same(l, 50, 52, 'P')
    same(l, 53, 99, '.')
  })

  it('sforamento di Necessità fino al Risparmio: caselle 76–90 a righe, 91–100 vuoti', () => {
    const l = layout(2000, 1300, 500)
    same(l, 0, 49, 'E')
    same(l, 50, 74, 'P')
    same(l, 75, 89, 'e')
    same(l, 90, 99, '.')
    expect(l.remainingUnits).toBeCloseTo(10, 9)
  })

  it('sforamento di Necessità e Desideri: prima Necessità, poi Desideri', () => {
    const l = layout(2000, 1100, 700)
    same(l, 50, 79, 'P')
    same(l, 80, 84, 'e')
    same(l, 85, 89, 'p')
    same(l, 90, 99, '.')
  })

  it('ritorno all\'inizio della griglia quando le zone successive sono piene', () => {
    const l = layout(2000, 200, 1700)
    same(l, 0, 9, 'E')
    same(l, 50, 79, 'P')
    same(l, 80, 99, 'p')
    same(l, 10, 44, 'p')
    same(l, 45, 49, '.')
    expect(l.overIncomeUnits).toBe(0)
  })

  it('zona al limite: piena e senza sforamento', () => {
    const l = layout(2000, 1000, 0)
    same(l, 0, 49, 'E')
    full(l, 0, 49)
    same(l, 50, 99, '.')
  })

  it('oltre le entrate: griglia piena e unità in più calcolate dai totali', () => {
    const five = layout(2000, 1500, 600)
    full(five, 0, 99)
    expect(five.overIncomeUnits).toBeCloseTo(5, 9)
    expect(five.spentUnits).toBe(100)
    expect(five.remainingUnits).toBe(0)
    expect(layout(2000, 1800, 600).overIncomeUnits).toBeCloseTo(20, 9)
  })

  it('importi non divisibili: 333,33 € su 3.000 € sono 11 caselle piene e il dodicesima all\'11,1%', () => {
    const l = layout(3000, 0, 333.33)
    same(l, 0, 49, '.')
    full(l, 50, 60)
    expect(l.squares[61].segments[0].amount).toBeCloseTo(0.1110, 4)
    same(l, 62, 99, '.')
    for (const q of l.squares) for (const s of q.segments) expect(s.amount).toBeGreaterThan(EPS)
  })

  it('entrata extra: con 2.500 € di entrate 500 € di Necessità sono 20 caselle', () => {
    const l = layout(2500, 500, 0)
    expect(l.squareValueCents).toBe(2500)
    same(l, 0, 19, 'E')
    same(l, 20, 99, '.')
  })

  it('una casella in parte piena riceve sopra lo sforamento successivo, senza perdere frazioni', () => {
    // Necessità 52,5 e Desideri 32,3 caselle: lo sforamento di Desideri completa la casella lasciata a metà
    const l = layout(2000, 1050, 646)
    expect(l.squares[82].segments.map((s) => [s.bucket, s.invading])).toEqual([['essentials', true], ['pleasure', true]])
    expect(l.squares[82].segments.reduce((sum, s) => sum + s.amount, 0)).toBeCloseTo(1, 9)
    expect(units(l)).toBeCloseTo(84.8, 9)
  })

  it.each([
    [2000, 0, 0],
    [2000, 5, 0],
    [2000, 1300, 500],
    [2000, 200, 1700],
    [2000, 1500, 600],
    [3000, 333.33, 777.77],
    [1234.56, 987.65, 432.1],
    [2000, 10.5, 1788],
    [100, 0.01, 99.98],
  ])('proprietà con entrate %d, Necessità %d e Desideri %d', (income, essentials, pleasure) => {
    for (const pct of [PCT_50_30_20, { essentials: 35, pleasure: 25, savings: 40 }, { essentials: 10, pleasure: 0, savings: 90 }]) {
      const l = layout(income, essentials, pleasure, pct)
      const total = ((essentials + pleasure) * 100) / income
      // la griglia contiene esattamente le unità spese, fino a 100
      expect(units(l)).toBeCloseTo(Math.min(total, 100), 6)
      expect(l.spentUnits).toBeCloseTo(Math.min(total, 100), 6)
      expect(l.remainingUnits).toBeCloseTo(100 - Math.min(total, 100), 6)
      expect(l.overIncomeUnits).toBeCloseTo(Math.max(0, total - 100), 6)
      for (const q of l.squares) expect(q.segments.reduce((sum, s) => sum + s.amount, 0)).toBeLessThanOrEqual(1 + EPS)
      // nessuno sforamento in una zona precedente finché una successiva ha spazio
      for (const z of l.zones.filter((z) => z.bucket !== 'savings')) {
        const wrapped = l.squares.slice(0, z.start).some((q) => q.segments.some((s) => s.invading && s.bucket === z.bucket))
        if (wrapped) full(l, z.start + z.size, 99)
      }
    }
  })
})

describe('zoneTexts', () => {
  function texts(income: number, essentials: number, pleasure: number, pct = PCT_50_30_20) {
    return zoneTexts({ incomeCents: income * 100, spentCents: { essentials: essentials * 100, pleasure: pleasure * 100 }, pct })
  }

  it('budget, speso e quanto resta in centesimi', () => {
    const t = texts(2000, 200, 0)
    expect(t.essentials).toEqual({ budgetCents: 100000, spentCents: 20000, overCents: 0, leftCents: 80000 })
    expect(t.pleasure).toEqual({ budgetCents: 60000, spentCents: 0, overCents: 0, leftCents: 60000 })
  })

  it('"Restano" è limitato dai soldi rimasti nel mese', () => {
    expect(texts(1000, 850, 0).pleasure.leftCents).toBe(15000)
  })

  it('"Restano" non scende sotto zero quando le entrate sono finite', () => {
    expect(texts(1000, 1000, 0).pleasure.leftCents).toBe(0)
  })

  it('zona al limite: nulla da spendere e nessuno sforamento', () => {
    expect(texts(2000, 1000, 0).essentials).toMatchObject({ overCents: 0, leftCents: 0 })
  })

  it('zona oltre il budget: sforamento in centesimi', () => {
    expect(texts(2000, 1100, 0).essentials.overCents).toBe(10000)
  })

  it('Risparmio intatto e intaccato, con l\'intacco limitato al budget del Risparmio', () => {
    expect(texts(2000, 1000, 500).savings).toMatchObject({ budgetCents: 40000, restCents: 50000, dentCents: 0 })
    expect(texts(2000, 1300, 500).savings).toMatchObject({ restCents: 20000, dentCents: 20000 })
    expect(texts(2000, 1800, 600).savings).toMatchObject({ restCents: -40000, dentCents: 40000 })
  })

  it('mese chiuso: percentuale troncata e obiettivo con confronto esatto', () => {
    expect(texts(2000, 900, 500).savings).toMatchObject({ restCents: 60000, shownPct: 30, reached: true })
    expect(texts(2000, 1004, 600).savings).toMatchObject({ restCents: 39600, shownPct: 19, reached: false })
    expect(texts(2000, 1000, 600).savings).toMatchObject({ restCents: 40000, shownPct: 20, reached: true })
    expect(texts(2000, 1000, 600.01).savings).toMatchObject({ shownPct: 19, reached: false })
    expect(texts(2000, 1100, 1000).savings).toMatchObject({ restCents: -10000, shownPct: -5, reached: false })
  })
})
