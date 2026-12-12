// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import ErrorMessage from '@/components/ErrorMessage'
import IconProvider from '@/components/IconProvider'
import { axeViolations } from '@/lib/axe'

afterEach(cleanup)

describe('ErrorMessage', () => {
  // Spec user-messages, "Messaggi di errore accanto ai campi"
  it('è un alert con id, testo e icona decorativa, nei colori Errore', () => {
    render(<ErrorMessage id="amount-error">Inserisci un importo.</ErrorMessage>, { wrapper: IconProvider })
    const alert = screen.getByRole('alert')
    expect(alert.id).toBe('amount-error')
    expect(alert.textContent).toBe('Inserisci un importo.')
    expect(alert.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    expect(alert.className).toContain('text-error')
    expect(alert.className).toContain('bg-error-surface')
  })

  it('nessuna violazione axe', async () => {
    const { container } = render(<ErrorMessage id="e">Errore.</ErrorMessage>, { wrapper: IconProvider })
    expect(await axeViolations(container)).toEqual([])
  })
})
