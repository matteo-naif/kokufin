# Design

## Context

Oggi `TransactionForm` elimina il record, mostra il toast e chiama `onDone`. Quando il toast compare il form è già smontato e `MonthScreen` rilegge i dati solo se cambia `month`.

## Goals / Non-Goals

**Goals:** recuperare un'eliminazione sbagliata senza fretta.

**Non-Goals:** annullare salvataggi, ripristini o "Cancella tutti i movimenti"; storico delle azioni.

## Decisions

**Il toast sta in `App`.** `TransactionForm` riceve `onDeleted(transaction)`; `App` torna al mese, mostra il toast e tiene un contatore `revision`. "Annulla" fa `db.transactions.add(transaction)` con lo stesso `id`, poi aumenta `revision`, che `MonthScreen` ha tra le dipendenze della lettura. In alternativa `useLiveQuery` di Dexie: una dipendenza in più per un solo caso.

**Toast di sonner** con `duration: Infinity` e, come `action`, il componente `ToastActions` con "Annulla" e la ✕. Nomi accessibili: "Annulla eliminazione" (contiene il testo visibile, WCAG 2.5.3) e "Chiudi il messaggio". Bersagli da 48 px. ✕ in alto a destra sulla riga del testo e "Annulla" sotto il testo, come una notifica Android: i due pulsanti su una riga sotto, a destra, sembravano staccati dal messaggio. Scartato il `closeButton` di sonner: mette la ✕ prima del testo nel DOM, quindi l'ordine del focus non segue quello visivo.

**Quando si chiude da solo.** `App` lo chiude quando si cambia mese, si apre un form, si aprono le impostazioni o arriva un altro toast. La chiusura va nelle azioni dell'utente, non in un effetto sull'indirizzo: anche il ritorno al mese dopo l'eliminazione cambia indirizzo e lo chiuderebbe subito. Il cambio di tab non lo chiude. Lo swipe resta.

**Focus.** Dopo l'eliminazione il focus va su "Annulla", senza scorrere la pagina: il toast sta in fondo al documento, e con TalkBack ci si arrivava solo scorrendo tutto l'elenco (prova sul telefono del 2026-12-24). Lo spostamento segue un'azione dell'utente, quindi non arriva inatteso. Dopo "Annulla", dopo la ✕ e dopo uno swipe con il focus nel toast il focus va alla tab scelta; `Tabs` espone il pulsante della tab scelta con una ref. Se il toast si chiude per un'altra azione (cambio di mese, form, impostazioni) il focus resta dove l'utente ha toccato. I pulsanti del toast fermano l'evento `focus`: sonner ricorda l'elemento che aveva il focus prima del toast e ce lo riporta quando il focus esce, e con TalkBack era una riga dell'elenco, non la tab.

**Spazio.** Finché il toast è aperto, il fondo dell'elenco e `scroll-padding-bottom` crescono dell'altezza del toast, così l'ultima riga si raggiunge.

**Suono.** "Annulla" non suona: `drop_002` è già partito e non c'è un suono per il ripristino.

## Risks / Trade-offs

- [Al 200% il toast copre circa un quarto dello schermo] → si chiude con la ✕ o con uno swipe.
- [L'app si chiude con il toast aperto] → l'eliminazione è già avvenuta: vale la conferma.
