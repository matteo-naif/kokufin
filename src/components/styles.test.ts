import { describe, expect, it } from 'vitest'
import {
  destructiveButtonClass,
  destructiveOutlineButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/styles'

describe('forme dei componenti', () => {
  it.each([
    ['primario', primaryButtonClass],
    ['secondario', secondaryButtonClass],
    ['distruttivo', destructiveButtonClass],
    ['distruttivo con bordo', destructiveOutlineButtonClass],
  ])('il pulsante %s è a pillola', (_, className) => {
    expect(className.split(' ')).toContain('rounded-full')
  })

  it('i campi hanno il raggio dei campi', () => {
    expect(inputClass.split(' ')).toContain('rounded-field')
  })

  it('i pulsanti pieni usano il testo sui fondi pieni', () => {
    expect(primaryButtonClass.split(' ')).toContain('text-on-fill')
    expect(destructiveButtonClass.split(' ')).toContain('text-on-fill')
  })
})
