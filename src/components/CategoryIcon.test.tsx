// @vitest-environment jsdom
import { ForkKnifeIcon } from '@phosphor-icons/react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import CategoryIcon from '@/components/CategoryIcon'
import IconProvider from '@/components/IconProvider'

afterEach(cleanup)

describe('CategoryIcon', () => {
  it('mostra l\'icona della categoria, nascosta allo screen reader', () => {
    const { container } = render(<CategoryIcon id="restaurants" />, { wrapper: IconProvider })
    const icon = container.querySelector('svg')!
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    const { container: expected } = render(<ForkKnifeIcon />, { wrapper: IconProvider })
    expect(icon.innerHTML).toBe(expected.querySelector('svg')!.innerHTML)
  })

  it('con un id sconosciuto non mostra nulla e non va in errore', () => {
    const { container } = render(<CategoryIcon id="categoria-tolta" />, { wrapper: IconProvider })
    expect(container.innerHTML).toBe('')
  })
})
