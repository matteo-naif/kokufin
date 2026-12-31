# Design

## Context

`ConfirmDialog` ha titolo, un pulsante di conferma e "Annulla". `exportData` non dice a chi la chiama se il file è stato salvato. Il plugin `SaveFile` risponde `{ saved: false }` se l'utente chiude la finestra.

Riferimenti visivi: `openspec/mockups/0.8.0/6-preferenze-e-backup.png` e `7-conferme-e-aspetto.png`.

## Goals / Non-Goals

**Goals:** ripartire da zero senza perdere dati per sbaglio.

**Non-Goals:** cancellare un solo mese; riportare percentuali e suoni ai valori iniziali; "Annulla" dopo la cancellazione; scrivere una parola per confermare.

## Decisions

**`exportData` restituisce un esito**, `Promise<boolean>`: vero solo se il file è stato salvato o condiviso. Falso se l'utente chiude la finestra o se c'è un errore. La cancellazione parte solo con vero. Nel browser, con il download diretto, non si può sapere se il file è arrivato: lì vale come salvato. Riguarda solo lo sviluppo e la demo web, che il README sconsiglia per i conti veri.

**Due pulsanti nella pagina, ognuno con la sua conferma.** La prima versione, come nel mockup, aveva un solo pulsante e un dialog con tre scelte. Provata sul telefono il 2026-12-31, ha portato a toccare "Cancella senza backup" al posto di "Esporta e cancella", senza rimedio. Ora la scelta si fa nella pagina e il dialog conferma una sola azione. Scartate: una seconda conferma dopo la prima (due modali di fila) e una parola da scrivere (tastiera, correttore e TalkBack la rendono faticosa, e il danno non la giustifica).

**`ConfirmDialog` con un testo in più.** Una prop facoltativa, `description`, collegata con `aria-describedby`. Il focus resta su "Annulla". Tutti i pulsanti si disattivano mentre l'azione è in corso.

**Margine dei dialog.** Tutti i dialog lasciano almeno 24 px per lato sugli schermi stretti (`dialogClass`), con margine e padding in px.

**Conteggio.** "47 movimenti di 6 mesi"; con un solo mese "3 movimenti"; con uno solo "1 movimento". Si legge all'apertura del dialog.

**Dopo la cancellazione.** Si torna al mese corrente, tab "Movimenti", con il toast "Backup salvato, movimenti cancellati" o "Movimenti cancellati". Un solo toast: quello di "Backup salvato" non compare in più.

**Senza movimenti** al posto dei pulsanti c'è "Non ci sono movimenti da cancellare.".

**Nessun "Annulla" nel toast.** `undo-delete` lo offre per un movimento; qui la rete di sicurezza è il backup, offerto per primo.

## Risks / Trade-offs

- [Un tocco di troppo su "Cancella senza backup"] → ogni pulsante ha la sua conferma: il titolo e il pulsante dicono "senza backup", il testo dice cosa si perde e il focus è su "Annulla".
