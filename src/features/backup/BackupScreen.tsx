import { Capacitor } from '@capacitor/core'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import ErrorMessage from '@/components/ErrorMessage'
import ScreenHeader from '@/components/ScreenHeader'
import { destructiveOutlineButtonClass, secondaryButtonClass } from '@/components/styles'
import { loadSampleData } from '@/data/sampleData'
import {
  type Backup,
  clearTransactions,
  countTransactions,
  createBackup,
  parseBackup,
  restoreBackup,
} from '@/features/backup/backup'
import { SaveFile } from '@/features/backup/saveFile'
import { today } from '@/lib/dates'

interface Props {
  onRestored: () => void
  /** Movimenti cancellati. */
  onCleared: () => void
  /** Dati di esempio caricati. */
  onSampleLoaded: () => void
  onBack: () => void
}

/** Esporta e importa tutti i dati in un file JSON, carica i dati di esempio e cancella i movimenti (spec backup). */
export default function BackupScreen({ onRestored, onCleared, onSampleLoaded, onBack }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const importRef = useRef<HTMLButtonElement>(null)
  // Backup letto dal file e in attesa di conferma
  const [pending, setPending] = useState<Backup | null>(null)
  const [invalid, setInvalid] = useState(false)
  const exportClearRef = useRef<HTMLButtonElement>(null)
  const clearRef = useRef<HTMLButtonElement>(null)
  // undefined = in caricamento
  const [count, setCount] = useState<{ transactions: number; months: number }>()
  // Conferma di cancellazione aperta: con o senza backup
  const [clearing, setClearing] = useState<'export' | 'direct' | null>(null)

  const sampleRef = useRef<HTMLButtonElement>(null)
  const [confirmingSample, setConfirmingSample] = useState(false)
  // Tocco in corso: senza, un doppio tocco caricherebbe i dati e tornerebbe al mese due volte
  const samplePending = useRef(false)

  useEffect(() => {
    countTransactions().then(setCount)
  }, [])

  /**
   * Vero solo se il file è stato salvato o condiviso, falso se l'utente rinuncia o c'è un errore.
   * Con il download del browser l'esito non si può sapere: vale come salvato.
   */
  async function exportData(): Promise<boolean> {
    let text: string
    try {
      text = await createBackup()
    } catch {
      toast.error('Esportazione non riuscita. Riprova.')
      return false
    }
    const name = `kokufin-backup-${today()}.json`
    // Nell'APK la WebView non supporta navigator.share con file né <a download>:
    // si apre la finestra di sistema "Salva con nome" (plugin locale SaveFile)
    if (Capacitor.isNativePlatform()) {
      try {
        return (await SaveFile.save({ name, data: text })).saved
      } catch {
        toast.error('Esportazione non riuscita. Riprova.')
        return false
      }
    }
    const file = new File([text], name, { type: 'application/json' })
    // Sul telefono il foglio di condivisione permette di salvare il file o di inviarlo
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return true
      } catch (e) {
        if ((e as Error).name === 'AbortError') return false // condivisione annullata dall'utente
        // Altri errori (per esempio NotAllowedError: il browser rifiuta il file anche se canShare
        // lo accetta, o l'attivazione utente è scaduta durante l'await): si scarica il file
      }
    }
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    // Revocato subito, l'indirizzo può sparire prima che il browser inizi il download
    setTimeout(() => URL.revokeObjectURL(url), 40_000)
    return true
  }

  async function exportOnly() {
    const saved = await exportData()
    // Se l'utente chiude la finestra non serve nessun messaggio; nel browser il download si vede da sé
    if (saved && Capacitor.isNativePlatform()) toast.success('Backup salvato')
  }

  async function askClear(mode: 'export' | 'direct') {
    const current = await countTransactions()
    setCount(current)
    setClearing(current.transactions > 0 ? mode : null)
  }

  async function clear(message: string) {
    try {
      await clearTransactions()
    } catch {
      toast.error('Cancellazione non riuscita. I movimenti non sono stati modificati.')
      setClearing(null) // chiude la conferma
      return
    }
    toast.success(message)
    onCleared()
  }

  async function exportAndClear() {
    if (await exportData()) await clear('Backup salvato, movimenti cancellati')
    else setClearing(null) // senza il backup non si cancella nulla
  }

  /** Con movimenti presenti chiede conferma, senza carica subito: non c'è nulla da sostituire. */
  async function askSample() {
    if (samplePending.current) return
    samplePending.current = true
    const current = await countTransactions()
    setCount(current)
    if (current.transactions > 0) setConfirmingSample(true)
    else await loadSample()
    samplePending.current = false
  }

  async function loadSample() {
    try {
      await loadSampleData()
    } catch {
      toast.error('Caricamento non riuscito. I movimenti non sono stati modificati.')
      setConfirmingSample(false) // chiude la conferma
      return
    }
    toast.success('Dati di esempio caricati')
    onSampleLoaded()
  }

  async function chooseFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // così si può scegliere di nuovo lo stesso file
    if (!file) return
    const backup = parseBackup(await file.text())
    setInvalid(!backup)
    if (backup) setPending(backup)
    else importRef.current!.focus()
  }

  async function restore() {
    try {
      await restoreBackup(pending!)
    } catch {
      // restoreBackup usa un'unica transazione del database: se fallisce, nulla è cambiato
      toast.error('Ripristino non riuscito. I dati non sono stati modificati.')
      setPending(null) // chiude la conferma
      return
    }
    toast.success('Dati ripristinati')
    onRestored()
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-4">
      <ScreenHeader title="Backup" onBack={onBack} />
      <p>
        Esporta salva movimenti e impostazioni in un file, da conservare o da spostare su un altro telefono. Importa
        sostituisce tutti i dati attuali con quelli di un file di backup.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={exportOnly} className={secondaryButtonClass}>
          Esporta
        </button>
        <button
          ref={importRef}
          type="button"
          onClick={() => fileRef.current!.click()}
          aria-describedby={invalid ? 'backup-error' : undefined}
          className={secondaryButtonClass}
        >
          Importa
        </button>
        {/* Selettore di file nativo, aperto dal pulsante Importa */}
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={chooseFile} />
      </div>
      {invalid && (
        <ErrorMessage id="backup-error">
          Il file scelto non è un backup di Kokufin valido. I dati non sono stati modificati.
        </ErrorMessage>
      )}
      <section aria-labelledby="sample-title" className="flex flex-col items-start gap-2 border-t border-separator pt-6">
        <h2 id="sample-title" className="font-heading text-xl font-bold">
          Dati di esempio
        </h2>
        <p>Carica movimenti finti su sei mesi, per provare l'app. Prendono il posto dei movimenti attuali.</p>
        <button ref={sampleRef} type="button" onClick={askSample} className={secondaryButtonClass}>
          Carica dati di esempio
        </button>
      </section>
      <section aria-labelledby="clear-title" className="flex flex-col gap-2 border-t border-separator pt-6">
        <h2 id="clear-title" className="font-heading text-xl font-bold">
          Cancella i movimenti
        </h2>
        <p>Cancella tutti i movimenti di tutti i mesi. Percentuali, suoni e tema restano come sono.</p>
        {count?.transactions === 0 && <p>Non ci sono movimenti da cancellare.</p>}
        {count !== undefined && count.transactions > 0 && (
          <div className="flex flex-wrap gap-3">
            <button
              ref={exportClearRef}
              type="button"
              onClick={() => askClear('export')}
              className={destructiveOutlineButtonClass}
            >
              Esporta e cancella
            </button>
            <button ref={clearRef} type="button" onClick={() => askClear('direct')} className={destructiveOutlineButtonClass}>
              Cancella senza backup
            </button>
          </div>
        )}
      </section>
      <ConfirmDialog
        open={pending !== null}
        title="Sostituire tutti i dati con quelli del backup?"
        confirmLabel="Ripristina"
        onConfirm={restore}
        onClose={() => setPending(null)}
        returnFocusRef={importRef}
      />
      <ConfirmDialog
        open={confirmingSample}
        title="Sostituire i movimenti con quelli di esempio?"
        description={count && `Perderai ${countLabel(count)}, se non hai un backup. Percentuali e suoni restano.`}
        confirmLabel="Sostituisci"
        onConfirm={loadSample}
        onClose={() => setConfirmingSample(false)}
        returnFocusRef={sampleRef}
      />
      <ConfirmDialog
        open={clearing === 'export'}
        title="Esportare e cancellare tutti i movimenti?"
        description={count && `Salverai un backup, poi l'app cancellerà ${countLabel(count)}.`}
        confirmLabel="Esporta e cancella"
        onConfirm={exportAndClear}
        onClose={() => setClearing(null)}
        returnFocusRef={exportClearRef}
      />
      <ConfirmDialog
        open={clearing === 'direct'}
        title="Cancellare tutti i movimenti senza backup?"
        description={
          count &&
          `Stai per cancellare ${countLabel(count)}. Non potrai ${count.transactions === 1 ? 'recuperarlo' : 'recuperarli'}.`
        }
        confirmLabel="Cancella senza backup"
        onConfirm={() => clear('Movimenti cancellati')}
        onClose={() => setClearing(null)}
        returnFocusRef={clearRef}
      />
    </main>
  )
}

/** "47 movimenti di 6 mesi": il numero dei mesi compare solo se sono più di uno. */
function countLabel({ transactions, months }: { transactions: number; months: number }): string {
  if (transactions === 1) return '1 movimento'
  return `${transactions} movimenti${months > 1 ? ` di ${months} mesi` : ''}`
}
