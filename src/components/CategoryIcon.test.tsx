// @vitest-environment jsdom
import { BriefcaseIcon, ForkKnifeIcon } from '@phosphor-icons/react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import CategoryIcon from '@/components/CategoryIcon'
import IconProvider from '@/components/IconProvider'

afterEach(cleanup)

function circle(id: string, size: 32 | 36 | 44 = 36) {
  const { container } = render(<CategoryIcon id={id} size={size} />, { wrapper: IconProvider })
  return container.firstElementChild as HTMLElement | null
}

function paths(Icon: typeof ForkKnifeIcon) {
  const { container } = render(<Icon />, { wrapper: IconProvider })
  return container.querySelector('svg')!.innerHTML
}

describe('CategoryIcon', () => {
  it('mostra l\'icona della categoria in un cerchio, tutto nascosto allo screen reader', () => {
    const el = circle('restaurants')!
    expect(el.getAttribute('aria-hidden')).toBe('true')
    expect(el.className).toContain('rounded-full')
    const icon = el.querySelector('svg')!
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.innerHTML).toBe(paths(ForkKnifeIcon))
  })

  // Spec appearance, scenario "Icona della categoria"
  it('il cerchio ha il colore del bucket, verde per le entrate; l\'icona ha il colore sui fondi pieni', () => {
    expect(circle('housing')!.className).toContain('bg-primary')
    expect(circle('restaurants')!.className).toContain('bg-chart-soft')
    const income = circle('salary')!
    expect(income.className).toContain('bg-success')
    expect(income.className).toContain('text-on-fill')
    expect(income.querySelector('svg')!.innerHTML).toBe(paths(BriefcaseIcon))
  })

  it('la misura del cerchio segue la prop, in rem', () => {
    expect(circle('housing', 32)!.style.width).toBe('2rem')
    expect(circle('housing', 36)!.style.height).toBe('2.25rem')
    expect(circle('housing', 44)!.style.width).toBe('2.75rem')
  })

  it('con un id sconosciuto non mostra nulla e non va in errore', () => {
    expect(circle('categoria-tolta')).toBeNull()
  })
})
