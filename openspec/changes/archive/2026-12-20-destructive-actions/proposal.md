# Proposal

## Why

Oggi le azioni distruttive non si distinguono dalle altre. "Elimina" nel form del movimento è un pulsante secondario (bordo `#857768`, testo scuro), uguale a qualunque azione innocua. Il pulsante di conferma del `ConfirmDialog` è marrone primario, con lo stesso aspetto di "Salva". Chi tocca "Elimina" o "Ripristina" non vede che l'azione cancella dati.

## What Changes

- Nel form del movimento, "Elimina" resta un pulsante con bordo, ma bordo e testo diventano rosso Errore `#991B1B`, con `TrashIcon` prima dell'etichetta. Non diventa pieno: l'azione principale della schermata resta "Salva".
- Nel `ConfirmDialog`, il pulsante di conferma diventa pieno, rosso `#991B1B` con testo bianco. Vale per tutte le conferme, oggi "Elimina" del movimento e "Ripristina" del backup. Il focus resta su "Annulla".
- Le azioni distruttive diventano il terzo uso del rosso Errore, dopo i messaggi e gli stati negativi delle barre: il rosso va solo ai pericoli veri.
- Il colore non è l'unico segnale: etichetta, icona e dialog di conferma dicono già l'azione (WCAG 1.4.1).
- Tutti i pulsanti hanno uno stato disattivato visibile, grigio. Oggi un pulsante `disabled` ("Salva" durante il salvataggio, la conferma dopo il tocco) ha lo stesso aspetto di uno attivo; con la conferma rossa sembrerebbe ancora pronto a cancellare.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `transactions`: il requisito "Modificare ed eliminare" descrive l'aspetto del pulsante "Elimina" e della sua conferma.
- `backup`: il requisito "Backup e ripristino" descrive l'aspetto della conferma "Ripristina".
- `accessibility`: nuovo requisito sull'aspetto dei pulsanti disattivati.

## Impact

- `src/components/styles.ts`: due classi nuove per i pulsanti distruttivi, accanto a `primaryButtonClass` e `secondaryButtonClass`; stato disattivato per tutte e quattro.
- `src/features/settings/PreferencesScreen.tsx`: nessuna modifica al codice, ma "Salva" disattivato cambia aspetto.
- `src/components/ConfirmDialog.tsx` e il suo test.
- `src/features/transactions/TransactionForm.tsx` e il suo test.
- `openspec/design.md`: palette (usi del rosso Errore), sezione "Icone" (`TrashIcon`).
- Nessuna dipendenza nuova: `TrashIcon` viene da `@phosphor-icons/react`, già installato.
