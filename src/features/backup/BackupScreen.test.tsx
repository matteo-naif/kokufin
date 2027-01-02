// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Toaster from '@/components/Toaster'
import { db, DEFAULT_SETTINGS, getSettings, type Transaction } from '@/data/db'
import BackupScreen from '@/features/backup/BackupScreen'
import { axeViolations } from '@/lib/axe'

// Capacitor e plugin SaveFile simulati: di default l'app gira nel browser
const native = vi.hoisted(() => ({
  isNativePlatform: vi.fn(() => false),
  save: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: native.isNativePlatform } }))
vi.mock('@/features/backup/saveFile', () => ({ SaveFile: { save: native.save } }))


beforeEach(async () => {
  await db.settings.clear()
  await db.transactions.clear()
})
// Lo stato dei toast di sonner è globale: senza dismiss un toast passa al test successivo
afterEach(() => {
  cleanup()
  toast.dismiss()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  native.isNativePlatform.mockReset().mockReturnValue(false)
  native.save.mockReset()
})

async function setup() {
  const onRestored = vi.fn()
  const onCleared = vi.fn()
  const onSampleLoaded = vi.fn()
  const onBack = vi.fn()
  render(
    <>
      <BackupScreen onRestored={onRestored} onCleared={onCleared} onSampleLoaded={onSampleLoaded} onBack={onBack} />
      <Toaster />
    </>,
  )
  await screen.findByRole('heading', { level: 1, name: 'Backup' })
  return { user: userEvent.setup(), onRestored, onCleared, onSampleLoaded, onBack }
}

describe('BackupScreen', () => {
  const TX: Transaction = { id: 1, date: '2026-11-03', amountCents: 4590, kind: 'expense', categoryId: 'restaurants' }
  const BACKUP = {
    app: 'kokufin',
    version: 1,
    transactions: [TX],
    settings: { idealPct: { essentials: 50, pleasure: 30, savings: 20 }, soundsEnabled: false },
  }
  const OLD_TX: Transaction = { id: 7, date: '2026-10-01', amountCents: 100, kind: 'expense', categoryId: 'gifts' }

  function fileInput() {
    return document.querySelector('input[type="file"]') as HTMLInputElement
  }

  function jsonFile(content: string) {
    return new File([content], 'backup.json', { type: 'application/json' })
  }

  it('nessuna violazione axe, anche con un file non valido e nella conferma di ripristino', async () => {
    const { user } = await setup()
    expect(await axeViolations()).toEqual([])
    await user.upload(fileInput(), jsonFile('{"app": "altro"}'))
    await screen.findByRole('alert')
    expect(await axeViolations()).toEqual([])
    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))
    await screen.findByRole('dialog')
    expect(await axeViolations()).toEqual([])
  })

  it('ha un solo h1, la regione main e i pulsanti Esporta e Importa', async () => {
    await setup()
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Backup'])
    const main = screen.getByRole('main')
    expect(within(main).getByRole('button', { name: 'Esporta' })).toBeTruthy()
    expect(within(main).getByRole('button', { name: 'Importa' })).toBeTruthy()
  })

  it('la freccia Indietro torna indietro', async () => {
    const { user, onBack, onRestored } = await setup()
    await user.click(screen.getByRole('button', { name: 'Torna indietro' }))
    expect(onBack).toHaveBeenCalled()
    expect(onRestored).not.toHaveBeenCalled()
  })

  it('ha un paragrafo introduttivo che spiega cosa si può fare', async () => {
    await setup()
    expect(screen.getByText(/Esporta salva movimenti e impostazioni.*Importa sostituisce tutti i dati/)).toBeTruthy()
  })

  // Spec backup, scenario "Esportazione": sul telefono il foglio di condivisione
  it('Esporta propone di condividere il file con movimenti e impostazioni', async () => {
    await db.transactions.add(TX)
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share })
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    const file: File = share.mock.calls[0][0].files[0]
    expect(file.name).toMatch(/^kokufin-backup-\d{4}-\d{2}-\d{2}\.json$/)
    const content = JSON.parse(await file.text())
    expect(content.transactions).toEqual([TX])
    expect(content.settings).toEqual({ idealPct: DEFAULT_SETTINGS.idealPct, soundsEnabled: true })
  })

  // Spec backup, scenario "Esportazione": senza condivisione il file si scarica
  it('Esporta scarica il file se la condivisione non è disponibile', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:backup')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(click).toHaveBeenCalled())
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toMatch(/^kokufin-backup-.*\.json$/)
    expect(link.href).toBe('blob:backup')
  })

  // Bug: con NotAllowedError da navigator.share l'esportazione falliva senza file
  it('Esporta scarica il file se la condivisione viene rifiutata', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('Permission denied', 'NotAllowedError'))
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share })
    URL.createObjectURL = vi.fn(() => 'blob:backup')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(click).toHaveBeenCalled())
    expect(share).toHaveBeenCalled()
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toMatch(/^kokufin-backup-.*\.json$/)
  })

  it('Esporta non scarica il file se l\'utente annulla la condivisione', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('Share canceled', 'AbortError'))
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    expect(click).not.toHaveBeenCalled()
  })

  // Spec backup, scenario "Esportazione nell'app Android": la WebView non ha navigator.share con file né <a download>
  it('nell\'app Android Esporta salva il file nella cartella scelta e conferma con un toast', async () => {
    await db.transactions.add(TX)
    native.isNativePlatform.mockReturnValue(true)
    native.save.mockResolvedValue({ saved: true })
    const webShare = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share: webShare })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    expect(await screen.findByText('Backup salvato')).toBeTruthy()
    const { name, data } = native.save.mock.calls[0][0]
    expect(name).toMatch(/^kokufin-backup-\d{4}-\d{2}-\d{2}\.json$/)
    expect(JSON.parse(data).transactions).toEqual([TX])
    expect(webShare).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })

  it('nell\'app Android chiudere la finestra senza salvare non mostra messaggi', async () => {
    native.isNativePlatform.mockReturnValue(true)
    native.save.mockResolvedValue({ saved: false })
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(native.save).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 50))
    expect(screen.queryByText('Backup salvato')).toBeNull()
    expect(screen.queryByText('Esportazione non riuscita. Riprova.')).toBeNull()
  })

  it('nell\'app Android se il file non si scrive mostra un errore', async () => {
    native.isNativePlatform.mockReturnValue(true)
    native.save.mockRejectedValue(new Error('Write failed'))
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    expect(await screen.findByText('Esportazione non riuscita. Riprova.')).toBeTruthy()
  })

  // Spec backup, scenario "Ripristino"
  it('con un backup valido e la conferma sostituisce i dati attuali', async () => {
    await db.transactions.add(OLD_TX)
    const { user, onRestored } = await setup()
    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))

    const dialog = await screen.findByRole('dialog', { name: 'Sostituire tutti i dati con quelli del backup?' })
    await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await user.click(within(dialog).getByRole('button', { name: 'Ripristina' }))

    expect(await screen.findByText('Dati ripristinati')).toBeTruthy()
    expect(onRestored).toHaveBeenCalled()
    expect(await db.transactions.toArray()).toEqual([TX])
    expect(await getSettings()).toEqual({ id: 'default', ...BACKUP.settings })
  })

  // Spec appearance, requisito "Tema fuori dai dati"
  it('il file esportato non contiene il tema, e un ripristino non lo cambia', async () => {
    localStorage.setItem('kokufin-theme', 'dark')
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share })
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))
    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    const content = JSON.parse(await share.mock.calls[0][0].files[0].text())
    expect(Object.keys(content).sort()).toEqual(['app', 'settings', 'transactions', 'version'])
    expect(Object.keys(content.settings).sort()).toEqual(['idealPct', 'soundsEnabled'])

    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Ripristina' }))
    await screen.findByText('Dati ripristinati')
    expect(localStorage.getItem('kokufin-theme')).toBe('dark')
    localStorage.clear()
  })

  it('Annulla nella conferma lascia i dati invariati e riporta il focus su Importa', async () => {
    await db.transactions.add(OLD_TX)
    const { user, onRestored } = await setup()
    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Annulla' }))

    expect(onRestored).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Importa' })))
    expect(await db.transactions.toArray()).toEqual([OLD_TX])
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  // Spec backup, scenario "File non valido"
  it('con un file non valido lascia i dati invariati e mostra un errore', async () => {
    await db.transactions.add(OLD_TX)
    const { user, onRestored } = await setup()
    await user.upload(fileInput(), jsonFile('{"app": "altro"}'))

    const error = await screen.findByRole('alert')
    expect(error.textContent).toMatch(/non è un backup di Kokufin valido/)
    // errore associato al pulsante Importa, che riceve il focus
    const importButton = screen.getByRole('button', { name: 'Importa' })
    expect(importButton.getAttribute('aria-describedby')).toBe(error.id)
    expect(document.activeElement).toBe(importButton)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onRestored).not.toHaveBeenCalled()
    expect(await db.transactions.toArray()).toEqual([OLD_TX])
  })

  // Bug: un doppio tocco su Ripristina ripristinava due volte e tornava indietro due volte
  it('un doppio tocco su Ripristina ripristina una volta sola', async () => {
    const { user, onRestored } = await setup()
    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))
    await user.dblClick(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Ripristina' }))

    await vi.waitFor(() => expect(onRestored).toHaveBeenCalled())
    expect(onRestored).toHaveBeenCalledTimes(1)
  })

  it('se il ripristino fallisce mostra un errore e non torna al mese', async () => {
    vi.spyOn(db.transactions, 'bulkAdd').mockRejectedValue(new Error('QuotaExceededError'))
    await db.transactions.add(OLD_TX)
    const { user, onRestored } = await setup()
    await user.upload(fileInput(), jsonFile(JSON.stringify(BACKUP)))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Ripristina' }))

    expect(await screen.findByText('Ripristino non riuscito. I dati non sono stati modificati.')).toBeTruthy()
    expect(onRestored).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Importa' })))
    expect(await db.transactions.toArray()).toEqual([OLD_TX])
  })

  it('se l\'esportazione fallisce mostra un errore', async () => {
    vi.spyOn(db.transactions, 'toArray').mockRejectedValue(new Error('UnknownError'))
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    expect(await screen.findByText('Esportazione non riuscita. Riprova.')).toBeTruthy()
  })

  // Bug: revocare l'indirizzo subito dopo il click poteva annullare il download
  it('Esporta non revoca l\'indirizzo del file subito dopo il download', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:backup')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Esporta' }))

    await vi.waitFor(() => expect(click).toHaveBeenCalled())
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
  })

  // Spec backup, requisito "Dati di esempio"
  describe('dati di esempio', () => {
    const LOAD = 'Carica dati di esempio'
    const SETTINGS = { id: 'default' as const, idealPct: { essentials: 60, pleasure: 20, savings: 20 }, soundsEnabled: false }

    async function openConfirm(txs: Transaction[]) {
      await db.transactions.bulkAdd(txs)
      const view = await setup()
      await view.user.click(screen.getByRole('button', { name: LOAD }))
      return { ...view, dialog: await screen.findByRole('dialog', { name: 'Sostituire i movimenti con quelli di esempio?' }) }
    }

    it('con movimenti presenti la conferma dice cosa si perde, con il focus su "Annulla"', async () => {
      const txs = Array.from({ length: 47 }, (_, i) => ({ ...TX, id: i + 1, date: `2026-0${(i % 6) + 1}-10` }))
      const { dialog } = await openConfirm(txs)
      expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe(
        'Perderai 47 movimenti di 6 mesi, se non hai un backup. Percentuali e suoni restano.',
      )
      await vi.waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Annulla' })))
      expect(await axeViolations()).toEqual([])
    })

    it('la conferma sostituisce i movimenti e conserva le impostazioni', async () => {
      await db.settings.put(SETTINGS)
      const { user, dialog, onSampleLoaded } = await openConfirm([OLD_TX])
      await user.click(within(dialog).getByRole('button', { name: 'Sostituisci' }))

      expect(await screen.findByText('Dati di esempio caricati')).toBeTruthy()
      expect(onSampleLoaded).toHaveBeenCalledTimes(1)
      expect(await db.transactions.get(OLD_TX.id)).toBeUndefined()
      expect(await db.transactions.count()).toBeGreaterThan(20)
      expect(await db.settings.toArray()).toEqual([SETTINGS])
    })

    it('Annulla lascia i movimenti e riporta il focus sul pulsante', async () => {
      const { user, dialog, onSampleLoaded } = await openConfirm([OLD_TX])
      await user.click(within(dialog).getByRole('button', { name: 'Annulla' }))

      await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: LOAD })))
      expect(onSampleLoaded).not.toHaveBeenCalled()
      expect(await db.transactions.toArray()).toEqual([OLD_TX])
    })

    it('senza movimenti carica subito, una volta sola anche con un doppio tocco', async () => {
      const { user, onSampleLoaded } = await setup()
      await user.dblClick(screen.getByRole('button', { name: LOAD }))

      expect(await screen.findByText('Dati di esempio caricati')).toBeTruthy()
      await new Promise((r) => setTimeout(r, 50))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(onSampleLoaded).toHaveBeenCalledTimes(1)
      expect(await db.transactions.count()).toBeGreaterThan(20)
    })

    it('se il caricamento fallisce mostra un errore e i movimenti restano', async () => {
      const { user, dialog, onSampleLoaded } = await openConfirm([OLD_TX])
      vi.spyOn(db.transactions, 'bulkAdd').mockRejectedValue(new Error('QuotaExceededError'))
      await user.click(within(dialog).getByRole('button', { name: 'Sostituisci' }))

      expect(await screen.findByText('Caricamento non riuscito. I movimenti non sono stati modificati.')).toBeTruthy()
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(onSampleLoaded).not.toHaveBeenCalled()
      expect(await db.transactions.toArray()).toEqual([OLD_TX])
    })
  })

  // Spec backup, requisito "Cancellazione di tutti i movimenti"
  describe('cancella i movimenti', () => {
    const EXPORT = 'Esporta e cancella'
    const DIRECT = 'Cancella senza backup'

    /** Avvia l'app Android simulata con `txs` e apre la conferma del pulsante `name`. */
    async function openConfirm(name: string, txs = [OLD_TX, TX]) {
      native.isNativePlatform.mockReturnValue(true)
      await db.transactions.bulkAdd(txs)
      const view = await setup()
      await view.user.click(await screen.findByRole('button', { name }))
      return { ...view, dialog: await screen.findByRole('dialog') }
    }

    const many = (n: number, months: number): Transaction[] =>
      Array.from({ length: n }, (_, i) => ({ ...TX, id: i + 1, date: `2026-0${(i % months) + 1}-10` }))

    const EXPORT_TITLE = 'Esportare e cancellare tutti i movimenti?'
    const DIRECT_TITLE = 'Cancellare tutti i movimenti senza backup?'
    it.each([
      [EXPORT, many(47, 6), EXPORT_TITLE, "Salverai un backup, poi l'app cancellerà 47 movimenti di 6 mesi."],
      [EXPORT, many(1, 1), EXPORT_TITLE, "Salverai un backup, poi l'app cancellerà 1 movimento."],
      [DIRECT, many(47, 6), DIRECT_TITLE, 'Stai per cancellare 47 movimenti di 6 mesi. Non potrai recuperarli.'],
      [DIRECT, many(3, 1), DIRECT_TITLE, 'Stai per cancellare 3 movimenti. Non potrai recuperarli.'],
      [DIRECT, many(1, 1), DIRECT_TITLE, 'Stai per cancellare 1 movimento. Non potrai recuperarlo.'],
    ])('la conferma di "%s" dice cosa si perde (%#)', async (name, txs, title, text) => {
      const { dialog } = await openConfirm(name, txs)
      expect(within(dialog).getByRole('heading').textContent).toBe(title)
      expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe(text)
      expect(within(dialog).getAllByRole('button').map((b) => b.textContent)).toEqual([name, 'Annulla'])
      await vi.waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Annulla' })))
      expect(await axeViolations()).toEqual([])
    })

    it.each([EXPORT, DIRECT])('Annulla non cancella nulla e riporta il focus su "%s"', async (name) => {
      const { user, dialog, onCleared } = await openConfirm(name)
      await user.click(within(dialog).getByRole('button', { name: 'Annulla' }))
      await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name })))
      expect(onCleared).not.toHaveBeenCalled()
      expect(await db.transactions.count()).toBe(2)
    })

    it('"Esporta e cancella" salva il file, poi cancella, con un solo toast', async () => {
      const { user, dialog, onCleared } = await openConfirm(EXPORT)
      // Al momento del salvataggio i movimenti ci sono ancora
      native.save.mockImplementation(async () => {
        expect(await db.transactions.count()).toBe(2)
        return { saved: true }
      })
      await user.click(within(dialog).getByRole('button', { name: 'Esporta e cancella' }))

      expect(await screen.findByText('Backup salvato, movimenti cancellati')).toBeTruthy()
      expect(screen.queryByText('Backup salvato')).toBeNull()
      expect(JSON.parse(native.save.mock.calls[0][0].data).transactions).toEqual([TX, OLD_TX])
      expect(onCleared).toHaveBeenCalledTimes(1)
      expect(await db.transactions.count()).toBe(0)
    })

    it.each([
      ['la finestra viene chiusa', () => native.save.mockResolvedValue({ saved: false }), false],
      ['il file non si scrive', () => native.save.mockRejectedValue(new Error('Write failed')), true],
    ])('"Esporta e cancella" non cancella nulla se %s', async (_, mockSave, showsError) => {
      const { user, dialog, onCleared } = await openConfirm(EXPORT)
      mockSave()
      await user.click(within(dialog).getByRole('button', { name: 'Esporta e cancella' }))

      await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(native.save).toHaveBeenCalled()
      if (showsError) expect(await screen.findByText('Esportazione non riuscita. Riprova.')).toBeTruthy()
      await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: EXPORT })))
      expect(onCleared).not.toHaveBeenCalled()
      expect(await db.transactions.count()).toBe(2)
    })

    it('nel browser "Esporta e cancella" non cancella nulla se la condivisione viene annullata', async () => {
      const { user, dialog, onCleared } = await openConfirm(EXPORT)
      native.isNativePlatform.mockReturnValue(false)
      const share = vi.fn().mockRejectedValue(new DOMException('Share canceled', 'AbortError'))
      vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share })
      await user.click(within(dialog).getByRole('button', { name: 'Esporta e cancella' }))

      await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(share).toHaveBeenCalled()
      expect(onCleared).not.toHaveBeenCalled()
      expect(await db.transactions.count()).toBe(2)
    })

    it('"Cancella senza backup" cancella senza esportare', async () => {
      const { user, dialog, onCleared } = await openConfirm(DIRECT)
      await user.click(within(dialog).getByRole('button', { name: 'Cancella senza backup' }))

      expect(await screen.findByText('Movimenti cancellati')).toBeTruthy()
      expect(native.save).not.toHaveBeenCalled()
      expect(onCleared).toHaveBeenCalledTimes(1)
      expect(await db.transactions.count()).toBe(0)
    })

    it('se la cancellazione fallisce mostra un errore e resta nella pagina', async () => {
      const { user, dialog, onCleared } = await openConfirm(DIRECT)
      vi.spyOn(db.transactions, 'clear').mockRejectedValue(new Error('UnknownError'))
      await user.click(within(dialog).getByRole('button', { name: 'Cancella senza backup' }))

      expect(await screen.findByText('Cancellazione non riuscita. I movimenti non sono stati modificati.')).toBeTruthy()
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(onCleared).not.toHaveBeenCalled()
    })

    it('senza movimenti al posto del pulsante c\'è un testo', async () => {
      await setup()
      expect(await screen.findByText('Non ci sono movimenti da cancellare.')).toBeTruthy()
      expect(screen.queryByRole('button', { name: DIRECT })).toBeNull()
      expect(screen.queryByRole('button', { name: EXPORT })).toBeNull()
    })
  })
})
