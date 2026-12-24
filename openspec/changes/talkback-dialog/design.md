# Design

## Context

Il `dialog` prende il nome da `aria-labelledby` e contiene un `h2` con lo stesso testo. Prove già fatte sul telefono, descritte in `openspec/roadmap.md`: `autofocus` prima di `showModal()` (tenuta), `aria-hidden` sull'`h2` con `aria-labelledby` (scartata: in "Vai al mese" legge quattro volte "2026, Annulla"), `aria-label` più `aria-hidden` (scartata: non cambia nulla).

Va per ultimo perché i dialog cambiano in `month-picker-bars` e `reset-data`.

## Goals / Non-Goals

**Goals:** una lettura del titolo, una del testo, una dell'elemento a fuoco.

**Non-Goals:** cambiare l'aspetto dei dialog; sostituire `<dialog>` con un componente di libreria.

## Decisions

**Una prova alla volta, sul telefono, in quest'ordine:**

1. Focus iniziale sull'`h2` con `tabindex="-1"` al posto di "Annulla", senza `aria-labelledby`: TalkBack legge l'elemento a fuoco. Va contro la regola "focus su Annulla", quindi si adotta solo se il primo passo in avanti porta al testo e non all'azione distruttiva.
2. `h2` tolto dal nome: `aria-label` sul dialog e titolo visibile come `p`.
3. Aggiornamento di Android System WebView, per capire se il difetto è già corretto a monte.

Ogni prova si annota qui con versione di Android, WebView e TalkBack. Ci si ferma alla prima che funziona su tutti i dialog.

**Criterio di chiusura.** Se falliscono tutte e tre, il change si chiude con la sola documentazione e senza delta di spec: una ripetizione non viola le WCAG 2.2 AA.

## Risks / Trade-offs

- [Una soluzione su misura per una versione di TalkBack] → si preferisce sempre la soluzione con meno ARIA.
