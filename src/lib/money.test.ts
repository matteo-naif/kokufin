import { describe, expect, it } from 'vitest'
import { centsToInput, formatCents, parseAmount } from '@/lib/money'

describe('parseAmount', () => {
  it.each([
    ['12', 1200],
    ['12,5', 1250],
    ['12,50', 1250],
    ['12.50', 1250],
    [' 0,01 ', 1],
  ])('%s → %i centesimi', (input, cents) => {
    expect(parseAmount(input)).toBe(cents)
  })

  // Spec transactions, scenario "Importo non valido": vuoto, zero o negativo
  it.each(['', '   ', '0', '0,00', '-5', 'abc', '12,345', '1.000,00'])(
    'rifiuta %j',
    (input) => {
      expect(parseAmount(input)).toBeNull()
    },
  )
})

describe('centsToInput', () => {
  it('produce un testo che parseAmount rilegge uguale', () => {
    expect(centsToInput(500)).toBe('5,00')
    expect(centsToInput(1)).toBe('0,01')
    expect(parseAmount(centsToInput(123456))).toBe(123456)
  })
})

describe('formatCents', () => {
  it('formatta in euro all\'italiana', () => {
    expect(formatCents(123456)).toBe('1.234,56 €')
    expect(formatCents(5)).toBe('0,05 €')
  })

  // Spec monthly-overview, "Separatore delle migliaia": anche con quattro cifre intere
  it('separa le migliaia con il punto da 1.000 € in su', () => {
    expect(formatCents(123450)).toBe('1.234,50\u00a0€')
    expect(formatCents(99999)).toBe('999,99\u00a0€')
    expect(formatCents(-150000)).toBe('\u22121.500,00\u00a0€')
  })

  it('i negativi usano il segno meno tipografico (U+2212), come l\'elenco movimenti', () => {
    expect(formatCents(-2000)).toBe('\u221220,00\u00a0€')
  })
})
