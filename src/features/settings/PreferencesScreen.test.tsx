// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Toaster from '@/components/Toaster'
import { db, DEFAULT_SETTINGS, getSettings } from '@/data/db'
import PreferencesScreen from '@/features/settings/PreferencesScreen'
import { axeViolations } from '@/lib/axe'

beforeEach(async () => {
  await db.settings.clear()
})
// Lo stato dei toast di sonner è globale: senza dismiss un toast passa al test successivo
afterEach(() => {
  cleanup()
  toast.dismiss()
})

async function setup() {
  const onSaved = vi.fn()
  const onBack = vi.fn()
  render(
    <>
      <PreferencesScreen onSaved={onSaved} onBack={onBack} />
      <Toaster />
    </>,
  )
  await screen.findByRole('group', { name: 'Che mese vuoi?' })
  return { user: userEvent.setup(), onSaved, onBack }
}

async function saved(essentials: number, pleasure: number, savings: number) {
  await db.settings.put({ id: 'default', idealPct: { essentials, pleasure, savings }, soundsEnabled: true })
}

const radio = (name: string) => screen.getByRole('radio', { name: new RegExp(`^${name}`) }) as HTMLInputElement
const checkedName = () => screen.getAllByRole('radio').find((r) => (r as HTMLInputElement).checked)!.closest('label')!.querySelector('[data-name]')!.textContent

/** Valore mostrato da un regolatore o dalla riga del Risparmio. */
const value = (bucket: string) => screen.getByTestId(`pct-${bucket}`).textContent
const pcts = () => [value('essentials'), value('pleasure'), value('savings')]
const button = (name: string) => screen.getByRole('button', { name })

describe('PreferencesScreen', () => {
  it('nessuna violazione axe, con i modelli e con "Su misura"', async () => {
    const { user } = await setup()
    expect(await axeViolations()).toEqual([])
    await user.click(radio('Su misura'))
    expect(await axeViolations()).toEqual([])
  })

  it('ha un solo h1 e la regione main', async () => {
    await setup()
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Preferenze'])
    expect(screen.getByRole('main')).toBeTruthy()
  })

  it('chiede "Che mese vuoi?" e spiega la scelta', async () => {
    await setup()
    const group = screen.getByRole('group', { name: 'Che mese vuoi?' })
    expect(group.getAttribute('aria-describedby')).toBeTruthy()
    expect(document.getElementById(group.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Scegli la divisione delle entrate più vicina a te.',
    )
  })

  it('mostra i tre modelli e "Su misura", senza campi numerici né totale', async () => {
    await setup()
    expect(screen.getAllByRole('radio').map((r) => r.closest('label')!.querySelector('[data-name]')!.textContent)).toEqual([
      'Equilibrio',
      'Casa al primo posto',
      'Metto da parte',
      'Su misura',
    ])
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByText(/Totale/)).toBeNull()
  })

  it('ha due sezioni con un titolo h2: la divisione delle entrate e i suoni', async () => {
    await setup()
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Che mese vuoi?', 'Suoni'])
    expect(screen.getByRole('region', { name: 'Suoni' })).toBeTruthy()
  })

  // Spec sounds, scenario "Interruttore accessibile"
  it('l\'interruttore "Suoni al tocco" è descritto dalla riga che dice cosa fa', async () => {
    await setup()
    const toggle = screen.getByRole('switch', { name: 'Suoni al tocco' })
    expect(document.getElementById(toggle.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Un suono breve quando tocchi Aggiungi, Salva ed Elimina.',
    )
  })

  // Spec settings, scenario "Default"
  it('di default è scelto "Equilibrio", senza regolatori, e i suoni sono attivi', async () => {
    await setup()
    expect(checkedName()).toBe('Equilibrio')
    expect(screen.queryByRole('button', { name: 'Aumenta Necessità' })).toBeNull()
    expect((screen.getByRole('switch', { name: 'Suoni al tocco' }) as HTMLInputElement).checked).toBe(true)
  })

  it('con percentuali salvate uguali a un modello è scelto quel modello', async () => {
    await saved(60, 20, 20)
    await setup()
    expect(checkedName()).toBe('Casa al primo posto')
  })

  // Spec settings, scenario "Percentuali già salvate"
  it('con 30 / 20 / 50 salvate è scelto "Su misura" con quei valori, e non si arrotondano', async () => {
    await saved(30, 20, 50)
    const { user, onSaved } = await setup()
    expect(checkedName()).toBe('Su misura')
    expect(pcts()).toEqual(['30%', '20%', '50%'])
    await user.click(button('Salva'))
    expect(onSaved).toHaveBeenCalled()
    expect((await getSettings()).idealPct).toEqual({ essentials: 30, pleasure: 20, savings: 50 })
  })

  // Spec settings, scenario "Lettura di un modello"
  it('lo screen reader legge nome, percentuali per nome e descrizione; "50 / 30 / 20" è nascosto', async () => {
    await setup()
    const equilibrio = radio('Equilibrio')
    expect(equilibrio.checked).toBe(true)
    expect(screen.getByRole('radio', { name: "Equilibrio Necessità 50%, Desideri 30%, Risparmio 20%. Un po' per tutto" })).toBe(
      equilibrio,
    )
    const label = equilibrio.closest('label')!
    expect(within(label).getByText('50 / 30 / 20').getAttribute('aria-hidden')).toBe('true')
  })

  // Spec settings, scenario "Barra del modello"
  it('ogni modello ha una barra nascosta allo screen reader, divisa con le sue percentuali', async () => {
    await setup()
    const bar = radio('Metto da parte').closest('label')!.querySelector<HTMLElement>('[data-bar]')!
    expect(bar.getAttribute('aria-hidden')).toBe('true')
    const segments = [...bar.querySelectorAll<HTMLElement>('[data-segment]')]
    expect(segments.map((s) => [s.dataset.segment, s.style.left, s.style.width])).toEqual([
      ['essentials', '0%', '50%'],
      ['pleasure', '50%', '20%'],
    ])
  })

  it('le frecce della tastiera cambiano il modello scelto', async () => {
    const { user } = await setup()
    radio('Equilibrio').focus()
    await user.keyboard('{ArrowDown}')
    expect(checkedName()).toBe('Casa al primo posto')
    expect(document.activeElement).toBe(radio('Casa al primo posto'))
  })

  // Spec settings, scenario "Scelta di un modello"
  it('scelto "Metto da parte" e salvato, le percentuali diventano 50 / 20 / 30', async () => {
    const { user, onSaved } = await setup()
    await user.click(radio('Metto da parte'))
    await user.click(button('Salva'))

    expect(onSaved).toHaveBeenCalled()
    expect(await screen.findByText('Impostazioni salvate')).toBeTruthy()
    expect(await getSettings()).toEqual({ id: 'default', idealPct: { essentials: 50, pleasure: 20, savings: 30 }, soundsEnabled: true })
  })

  it('salva i suoni disattivati', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('switch', { name: 'Suoni al tocco' }))
    await user.click(button('Salva'))
    await screen.findByText('Impostazioni salvate')
    expect((await getSettings()).soundsEnabled).toBe(false)
  })

  // Spec settings, scenario "Uscita senza salvare"
  it('la freccia Indietro torna indietro senza salvare; non c\'è il pulsante Annulla', async () => {
    const { user, onSaved, onBack } = await setup()
    expect(screen.queryByRole('button', { name: 'Annulla' })).toBeNull()
    await user.click(radio('Casa al primo posto'))
    await user.click(button('Torna indietro'))

    expect(onBack).toHaveBeenCalled()
    expect(onSaved).not.toHaveBeenCalled()
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('"Su misura" parte dalle percentuali del modello scelto prima', async () => {
    const { user } = await setup()
    await user.click(radio('Casa al primo posto'))
    await user.click(radio('Su misura'))
    expect(pcts()).toEqual(['60%', '20%', '20%'])
    expect(screen.getByRole('radio', { name: /^Su misura Necessità 60%, Desideri 20%, Risparmio 20%\./ })).toBeTruthy()
  })

  describe('regolatori', () => {
    // Spec settings, scenario "Un passo"
    it('un passo cambia di 5 e il Risparmio è la differenza', async () => {
      await saved(55, 25, 20)
      const { user } = await setup()
      await user.click(button('Aumenta Necessità'))
      expect(pcts()).toEqual(['60%', '25%', '15%'])
      await user.click(button('Diminuisci Desideri'))
      expect(pcts()).toEqual(['60%', '20%', '20%'])
      await user.click(button('Salva'))
      await screen.findByText('Impostazioni salvate')
      expect((await getSettings()).idealPct).toEqual({ essentials: 60, pleasure: 20, savings: 20 })
    })

    // Spec settings, scenario "Valore non multiplo di 5"
    it.each([
      ['Aumenta Necessità', '35%', '38%'],
      ['Diminuisci Necessità', '30%', '43%'],
    ])('con Necessità a 33, "%s" porta a %s', async (name, essentials, savings) => {
      await saved(33, 27, 40)
      const { user } = await setup()
      await user.click(button(name))
      expect(pcts()).toEqual([essentials, '27%', savings])
    })

    it('non supera ciò che resta al Risparmio, che si ferma a 0', async () => {
      await saved(47, 50, 3)
      const { user } = await setup()
      await user.click(button('Aumenta Necessità'))
      expect(pcts()).toEqual(['50%', '50%', '0%'])
    })

    // Spec settings, scenario "Limite"
    it('con il Risparmio a 0 i pulsanti per aumentare sono disattivati, non fanno nulla e tengono il focus', async () => {
      await saved(55, 40, 5)
      const { user } = await setup()
      const up = button('Aumenta Necessità')
      await user.click(up)
      expect(pcts()).toEqual(['60%', '40%', '0%'])
      expect(up.getAttribute('aria-disabled')).toBe('true')
      expect(button('Aumenta Desideri').getAttribute('aria-disabled')).toBe('true')
      expect(document.activeElement).toBe(up)

      await user.click(up)
      await user.click(button('Aumenta Desideri'))
      expect(pcts()).toEqual(['60%', '40%', '0%'])
      expect(button('Diminuisci Necessità').getAttribute('aria-disabled')).toBeNull()
    })

    it('a 0 il pulsante per diminuire è disattivato', async () => {
      await saved(95, 5, 0)
      const { user } = await setup()
      const down = button('Diminuisci Desideri')
      await user.click(down)
      expect(pcts()).toEqual(['95%', '0%', '5%'])
      expect(down.getAttribute('aria-disabled')).toBe('true')
      expect(document.activeElement).toBe(down)
      await user.click(down)
      expect(pcts()).toEqual(['95%', '0%', '5%'])
    })

    // Spec settings, scenario "Annuncio"
    it('annuncia solo il valore cambiato: Necessità e Desideri sono regioni live, il Risparmio no', async () => {
      await saved(30, 20, 50)
      await setup()
      expect(screen.getByTestId('pct-essentials').getAttribute('aria-live')).toBe('polite')
      expect(screen.getByTestId('pct-pleasure').getAttribute('aria-live')).toBe('polite')
      expect(screen.getByTestId('pct-savings').closest('[aria-live]')).toBeNull()
    })
  })
})
