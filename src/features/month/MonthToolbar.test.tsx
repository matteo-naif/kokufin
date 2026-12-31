// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import IconProvider from '@/components/IconProvider'
import MonthToolbar from '@/features/month/MonthToolbar'
import { axeViolations } from '@/lib/axe'

// Mese corrente: dicembre 2026
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 24))
})
afterAll(() => vi.useRealTimers())
afterEach(cleanup)

// Il mese mostrato vive nel genitore, come in MonthScreen; la barra sta in main, come nella schermata
function Harness({ initial, onPick, onAdd }: { initial: string; onPick: () => void; onAdd: () => void }) {
  const [month, setMonth] = useState(initial)
  const calendarRef = useRef<HTMLButtonElement>(null)
  return (
    <main>
      <h1>{month}</h1>
      <MonthToolbar month={month} onMonthChange={setMonth} onPick={onPick} onAdd={onAdd} calendarRef={calendarRef} />
    </main>
  )
}

function setup(initial: string) {
  const onPick = vi.fn()
  const onAdd = vi.fn()
  render(<Harness initial={initial} onPick={onPick} onAdd={onAdd} />, { wrapper: IconProvider })
  return { user: userEvent.setup(), onPick, onAdd }
}

const shown = () => screen.getByRole('heading', { level: 1 }).textContent
const nav = () => screen.getByRole('navigation', { name: 'Mese' })
const names = () => within(nav()).getAllByRole('button').map((b) => b.getAttribute('aria-label'))

describe('MonthToolbar', () => {
  // Spec navigation, scenario "Nomi accessibili"
  it('ha il gruppo "Mese" con frecce e calendario, poi "Aggiungi movimento" fuori dal gruppo', () => {
    setup('2026-12')
    expect(names()).toEqual(['Vai a novembre 2026', 'Dicembre 2026, scegli il mese', 'Vai a gennaio 2027'])
    const add = screen.getByRole('button', { name: 'Aggiungi movimento' })
    expect(nav().contains(add)).toBe(false)
    expect(nav().compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('il calendario apre "Vai al mese" e il "+" il nuovo movimento', async () => {
    const { user, onPick, onAdd } = setup('2026-12')
    const calendar = screen.getByRole('button', { name: 'Dicembre 2026, scegli il mese' })
    expect(calendar.getAttribute('aria-haspopup')).toBe('dialog')
    await user.click(calendar)
    expect(onPick).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Aggiungi movimento' }))
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  // Spec monthly-overview, scenario "Fine delle frecce"
  it('al mese corrente la freccia "successivo" è disattivata, raggiungibile e non cambia mese', async () => {
    const { user } = setup('2026-12')
    const next = screen.getByRole('button', { name: 'Vai a gennaio 2027' })
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect(next.hasAttribute('disabled')).toBe(false)
    await user.click(next)
    expect(shown()).toBe('2026-12')
    next.focus()
    expect(document.activeElement).toBe(next)
  })

  it('in un mese futuro la freccia "successivo" è disattivata e "precedente" torna indietro', async () => {
    const { user } = setup('2027-03')
    await user.click(screen.getByRole('button', { name: 'Vai a aprile 2027' }))
    expect(shown()).toBe('2027-03')
    await user.click(screen.getByRole('button', { name: 'Vai a febbraio 2027' }))
    expect(shown()).toBe('2027-02')
  })

  it('in un mese passato le frecce cambiano mese in tutte e due le direzioni', async () => {
    const { user } = setup('2026-10')
    const next = screen.getByRole('button', { name: 'Vai a novembre 2026' })
    expect(next.hasAttribute('aria-disabled')).toBe(false)
    await user.click(next)
    expect(shown()).toBe('2026-11')
    await user.click(screen.getByRole('button', { name: 'Vai a ottobre 2026' }))
    expect(shown()).toBe('2026-10')
  })

  // Spec monthly-overview, scenario "Ritorno al mese corrente"
  it('"Dic" compare solo fuori dal mese corrente, riporta a dicembre e passa il focus a "precedente"', async () => {
    cleanup()
    setup('2026-12')
    expect(screen.queryByRole('button', { name: /^Dic,/ })).toBeNull()
    cleanup()

    const { user } = setup('2026-08')
    const back = screen.getByRole('button', { name: 'Dic, torna a dicembre 2026' })
    expect(back.textContent).toBe('Dic')
    expect(names()).toEqual([
      'Vai a luglio 2026',
      'Agosto 2026, scegli il mese',
      'Vai a settembre 2026',
      'Dic, torna a dicembre 2026',
    ])
    await user.click(back)
    expect(shown()).toBe('2026-12')
    expect(screen.queryByRole('button', { name: /^Dic,/ })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Vai a novembre 2026' }))
  })

  it('anche da un mese futuro "Dic" riporta al mese corrente', async () => {
    const { user } = setup('2027-05')
    await user.click(screen.getByRole('button', { name: 'Dic, torna a dicembre 2026' }))
    expect(shown()).toBe('2026-12')
  })

  it('nessuna violazione axe, al mese corrente e fuori', async () => {
    setup('2026-12')
    expect(await axeViolations()).toEqual([])
    cleanup()
    setup('2026-08')
    expect(await axeViolations()).toEqual([])
  })
})
