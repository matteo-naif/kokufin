# Design

## Context

`npm run apk` produce un APK di debug firmato con `~/.android/debug.keystore` del computer che lo genera. Non ci sono workflow. `restoreBackup` sostituisce già tutto in una transazione.

Riferimenti visivi: `openspec/mockups/0.8.0/6-preferenze-e-backup.png` e `7-conferme-e-aspetto.png`.

## Goals / Non-Goals

**Goals:** provare l'app in pochi minuti; aggiornamenti installabili sopra la versione precedente.

**Non-Goals:** Play Store; APK di produzione ridotto; dati di esempio alla prima apertura dell'APK; dati di esempio caricati da soli, senza un tocco dell'utente.

## Decisions

**Stessa chiave di firma per tutti gli APK.** Android rifiuta un aggiornamento firmato con una chiave diversa. Un runner di GitHub crea ogni volta una chiave nuova: chi ha installato un APK dovrebbe disinstallare l'app, perdendo i dati. Per questo il workflow ricrea `~/.android/debug.keystore` dal segreto `DEBUG_KEYSTORE_BASE64`, che contiene la chiave già usata dagli APK generati in locale. Gradle non cambia. Se il segreto manca il workflow si ferma. Il segreto lo aggiunge l'utente su GitHub: la chiave non va nel repository.

**Workflow.** Parte da un tag `X.Y.Z` senza prefisso. Passi: controllo che il tag sia uguale a `version` di `package.json`, `npm ci`, `npm run lint`, `npm test`, `npm run apk`, creazione della release con l'APK. JDK 21, permesso `contents: write` e nessun altro.

**Nell'APK dati di esempio solo in Backup.** Chi installa l'app vuole inserire i suoi dati, quindi la schermata vuota non li propone (deciso con l'utente).

**Nel web anche nella schermata del mese.** Chi apre la demo vuole vedere cosa fa l'app e non sa che i dati di esempio sono in Backup (deciso con l'utente il 2026-12-31). Si distingue con `!Capacitor.isNativePlatform()`, senza una build separata. L'invito compare solo se il database non ha nessun movimento, in nessun mese: `db.transactions.count()`, letto insieme ai dati del mese. Un mese vuoto con movimenti in altri mesi non lo mostra. Non serve conferma, perché non c'è nulla da sostituire.

**Avviso nello stesso blocco.** "Demo: i dati restano in questo browser e possono andare persi." sta accanto al pulsante, prima che il visitatore inserisca qualcosa. Sparisce con il primo movimento: un avviso fisso toglierebbe spazio al riepilogo.

**Codice condiviso in `src/data/sampleData.ts`.** Lo usano `backup` e `month`, e una feature non importa da un'altra. Dopo il caricamento dalla schermata del mese, `App` passa al mese corrente, fa rileggere i dati con `revision` e sposta il focus sulla tab scelta, perché il pulsante toccato non c'è più.

**Sostituiscono e non si aggiungono.** Mescolati ai dati veri non si potrebbero più separare. Con movimenti presenti serve la conferma; senza, si caricano subito. Percentuali, suoni e tema restano.

**Contenuto.** `sampleTransactions(today)` è una funzione pura: sei mesi che finiscono con quello corrente, senza date future. Contiene un mese con Desideri oltre il budget, uno con Necessità oltre il budget e uno senza entrate, così ogni stato si vede.

## Risks / Trade-offs

- [L'APK di debug fa comparire l'avviso di Android] → spiegato nel README.
- [Il primo giorno del mese quello corrente ha un solo movimento] → gli altri cinque mesi bastano a provare l'app.
- [Chi perde la chiave locale non può più aggiornare l'app installata] → conservarne una copia; resta il backup dei dati.
