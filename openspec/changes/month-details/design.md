# Design

## Context

`compact-transaction-row` (2026-12-12) aveva tolto dalla riga il nome della categoria quando c'è una descrizione. Il prototipo lo rimette in piccolo: con il cerchio la riga è già alta 36 px, quindi due righe di testo non la allungano quasi. La scelta è cambiata per leggibilità, non per un errore di allora.

Riferimenti visivi: `openspec/mockups/0.8.0/1-mese.png` e `2-categorie-e-inizio-mese.png`.

## Goals / Non-Goals

**Goals:** riconoscere categoria e bucket di ogni spesa; sapere quanto pesa ogni categoria.

**Non-Goals:** filtri, confronto tra mesi, tocco su una categoria per vederne i movimenti.

## Decisions

**`CategoryIcon` con il cerchio.** Il componente ricava il bucket dalla categoria e disegna il cerchio, con una prop per la misura: 36 px nell'elenco, 44 px in Categorie, 32 px nel menu del form. Icona nel colore `--color-on-fill`. Resta decorativa. Il contrasto dell'icona è almeno 3:1 su tutti e tre i colori (bianco su `#B07C52` 3,59:1).

**Riga del movimento.** Prima riga descrizione, al massimo due righe; seconda riga categoria, `0.875rem`, `--color-text-tertiary`. Senza descrizione c'è solo la categoria, in corpo normale. Il testo visibile basta allo screen reader: lo `span` `sr-only` di oggi si toglie, e l'ordine di lettura diventa descrizione, categoria, importo.

**Classifica unica e non per bucket.** La domanda della vista è "dove sono finiti i soldi": la prima voce deve essere la più alta in assoluto. Il bucket resta scritto sotto il nome.

**Percentuali al posto delle barre.** Con una sola lista ordinata la lunghezza ripeterebbe l'ordine; la percentuale aggiunge il peso sul totale. Arrotondata all'intero; sotto lo 0,5% dice "meno dell'1%". Le percentuali possono sommare 99 o 101: è accettato.

**Prime cinque.** L'ultima riga è un `button` con `aria-expanded`: "Altre 7 categorie" con importo e percentuale del resto; aperto dice "Mostra solo le prime 5". Con sei categorie dice "Un'altra categoria". Al cambio di mese si richiude. Il focus resta sul pulsante.

**Totale delle altre categorie.** La percentuale si calcola sulla somma e non sommando gli arrotondamenti.

## Risks / Trade-offs

- [Si perdono i totali per bucket] → sono già nel riepilogo, sopra le tab ("Spesi X su Y").
- [Descrizione lunga più categoria] → tre righe al massimo.
