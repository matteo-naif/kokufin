# Proposal

## Why

Usando l'app ogni giorno sono emersi piccoli attriti: importi grandi difficili da leggere, errori di validazione che si confondono con il resto del testo, un toast che copre i pulsanti, righe dell'elenco che non sembrano toccabili e un bug per cui le frecce del mese a volte non rispondono dopo uno swipe. Nessuno è grave da solo, insieme rendono l'app meno affidabile. Sono il primo blocco della 0.6.0.

## What Changes

- Tutti gli importi mostrati usano il punto come separatore delle migliaia (`1.234,50 €`). Oggi il formato italiano non raggruppa le cifre sotto i cinque interi, quindi `1234,50 €` resta attaccato.
- Il pulsante per tornare al mese corrente diventa "Vai al mese corrente": il verbo è nel testo visibile, come per le frecce ("Vai a ottobre 2026").
- Campo importo: il punto digitato diventa subito virgola, così il valore si legge sempre nel formato italiano. Il punto come separatore decimale era già accettato.
- Ogni riga dell'elenco movimenti ha una freccia a destra (chevron): dice che la riga si apre.
- Nel form del movimento il campo "Nota (facoltativa)" diventa "Descrizione (facoltativa)" e si sposta subito dopo l'importo. Cambia solo il testo mostrato: il dato salvato resta `note`, nessuna migrazione, i backup restano compatibili.
- I messaggi di errore accanto ai campi diventano un riquadro di errore (colori semantici Errore, bordo e icona) e il campo non valido ha il bordo rosso. Restano accanto al campo, non in un toast.
- I toast si chiudono con uno swipe a sinistra, a destra o in basso.
- Bug: una freccia toccata mentre il mese scorre dopo uno swipe viene annullata dallo swipe stesso. La freccia deve sempre avere effetto.

## Capabilities

### New Capabilities

- `user-messages`: come l'app comunica esiti ed errori all'utente: toast di conferma ed errore, messaggi di errore accanto ai campi.

### Modified Capabilities

- `monthly-overview`: testo del pulsante "Vai al mese corrente", frecce sempre efficaci anche durante lo scorrimento dello swipe, chevron sulle righe dell'elenco, "descrizione" al posto di "nota" nell'elenco, separatore delle migliaia negli importi.
- `transactions`: campo "Descrizione" subito dopo l'importo, punto convertito in virgola nel campo importo.

## Impact

- `src/lib/money.ts`: formato degli importi con raggruppamento delle migliaia. Cambia l'aspetto di ogni importo dell'app (elenco, barre, Categorie).
- `src/features/month/MonthScreen.tsx` e `useMonthSwipe.ts`: pulsante del mese corrente, chevron, correzione del bug delle frecce.
- `src/features/transactions/TransactionForm.tsx`: ordine dei campi, etichetta, campo importo.
- `src/components/Field.tsx`, nuovo componente generico per il messaggio di errore in `src/components/`, `src/features/settings/PreferencesScreen.tsx`, `src/features/backup/BackupScreen.tsx`: stile degli errori.
- `src/components/Toaster.tsx`: direzioni dello swipe.
- Test esistenti che cercano "Nota (facoltativa)" e "Torna al mese corrente".
- `openspec/design.md` (icone in uso, errori nel design system) e `README.md` ("nota" diventa "descrizione").
- Nessuna dipendenza nuova, nessun cambio al modello dati né al formato del backup.
