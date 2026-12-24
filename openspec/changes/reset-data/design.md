# Design

## Context

`ConfirmDialog` ha titolo, un pulsante di conferma e "Annulla". `exportData` non dice a chi la chiama se il file è stato salvato. Il plugin `SaveFile` risponde `{ saved: false }` se l'utente chiude la finestra.

Riferimenti visivi: `openspec/mockups/0.8.0/6-preferenze-e-backup.png` e `7-conferme-e-aspetto.png`.

## Goals / Non-Goals

**Goals:** ripartire da zero senza perdere dati per sbaglio.

**Non-Goals:** cancellare un solo mese; riportare percentuali e suoni ai valori iniziali; "Annulla" dopo la cancellazione.

## Decisions

**`exportData` restituisce un esito**, `Promise<boolean>`: vero solo se il file è stato salvato o condiviso. Falso se l'utente chiude la finestra o se c'è un errore. La cancellazione parte solo con vero. Nel browser, con il download diretto, non si può sapere se il file è arrivato: lì vale come salvato. Riguarda solo lo sviluppo.

**`ConfirmDialog` con un testo e un'azione in più.** Due prop facoltative: `description`, collegata con `aria-describedby`, e `secondaryAction` (etichetta e funzione), con bordo rosso. Con tre pulsanti il dialog li mette in colonna, a tutta larghezza. Il focus resta su "Annulla". Tutti i pulsanti si disattivano mentre l'azione è in corso.

**Conteggio.** "47 movimenti di 6 mesi"; con un solo mese "3 movimenti"; con uno solo "1 movimento". Si legge all'apertura del dialog.

**Dopo la cancellazione.** Si torna al mese corrente, tab "Movimenti", con il toast "Backup salvato, movimenti cancellati" o "Movimenti cancellati". Un solo toast: quello di "Backup salvato" non compare in più.

**Senza movimenti** al posto del pulsante c'è "Non ci sono movimenti da cancellare.".

**Nessun "Annulla" nel toast.** `undo-delete` lo offre per un movimento; qui la rete di sicurezza è il backup, offerto per primo.

## Risks / Trade-offs

- [Un tocco di troppo su "Cancella senza backup"] → il dialog dice cosa si perde, il focus è su "Annulla" e l'azione consigliata è l'altra.
