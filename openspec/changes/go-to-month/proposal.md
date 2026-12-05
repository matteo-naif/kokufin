# Proposal

## Why

Oggi per vedere un mese lontano bisogna toccare la freccia o fare uno swipe una volta per ogni mese: per tornare a un anno fa servono dodici tocchi. Una scelta diretta del mese rende veloce consultare il passato e preparare i mesi futuri. È il secondo blocco della 0.6.0.

## What Changes

- Il titolo del mese diventa un pulsante, con l'icona di una freccia in giù accanto: si vede che si può toccare.
- Il tocco apre il dialog "Vai al mese": in alto l'anno, con le frecce per l'anno precedente e il successivo, sotto i 12 mesi in una griglia da tre colonne. Il mese mostrato è evidenziato.
- Il tocco su un mese chiude il dialog e mostra quel mese. "Annulla", il tasto Indietro o Esc chiudono senza cambiare mese.
- Non ci sono limiti né sul passato né sul futuro.
- Le frecce del mese precedente e successivo restano, sotto il titolo con "Vai al mese corrente". Titolo, frecce e "Vai al mese corrente" formano il gruppo del mese, prima dell'ingranaggio.
- Il tasto Indietro di Android, con un dialog aperto, chiude il dialog. Vale anche per le conferme che esistono già (eliminazione del movimento, ripristino del backup).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: nuovo requisito per scegliere il mese dal titolo con il dialog "Vai al mese".
- `accessibility`: tra gli esempi dei controlli senza testo visibile entrano le frecce dell'anno del dialog "Vai al mese".
- `navigation`: il tasto Indietro di Android con un dialog aperto chiude il dialog. Oggi sulla schermata del mese chiuderebbe l'app, e nel form del movimento uscirebbe dal form lasciando aperta la conferma di eliminazione.

## Impact

- `src/features/month/MonthScreen.tsx`: titolo come pulsante che apre il dialog.
- Nuovo `src/features/month/MonthPickerDialog.tsx` con il suo test. Lo usa solo la schermata del mese, quindi sta nella sua feature.
- `src/main.tsx`: il listener `backButton` chiude il dialog aperto prima di tornare indietro o chiudere l'app.
- `src/lib/dates.ts`: forse una funzione per il nome breve del mese, se non basta `Intl` direttamente nel componente.
- `openspec/design.md`: `CaretDownIcon` in "Icone in uso".
- `README.md`: la scelta diretta del mese è una funzione visibile.
- Nessuna dipendenza nuova, nessun cambio al modello dati né al backup.
