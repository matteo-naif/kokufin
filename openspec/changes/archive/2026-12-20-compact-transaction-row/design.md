# Design

## Context

La riga sta in `src/features/month/MonthScreen.tsx`: un `button` con `CategoryIcon`, una colonna `flex-col` con il nome (`CATEGORY_NAME.get(t.categoryId)`) e, se c'è, la descrizione (`text-sm`, `text-text-secondary`, `line-clamp-2`, `wrap-break-word`), poi importo e `CaretRightIcon`. Il nome accessibile del `button` è il suo testo. Le motivazioni sono nella proposal.

## Goals / Non-Goals

**Goals:**
- Una riga di testo per i movimenti senza descrizione lunga, al massimo due.
- Stessa lettura con TalkBack di oggi: categoria, descrizione, importo.

**Non-Goals:**
- Rendere obbligatoria la descrizione: i movimenti salvati e i backup vecchi possono non averla, quindi il ripiego sulla categoria serve comunque.
- Cambiare la vista Categorie o il form.

## Decisions

**Testo visibile: `t.note || CATEGORY_NAME.get(t.categoryId)`.** `||` e non `??`: una descrizione vuota, possibile in un backup scritto a mano, ripiega sulla categoria invece di lasciare la colonna vuota.

**Nome della categoria in uno `span` `sr-only`.** Quando si vede la descrizione, il nome sta in uno `span` `sr-only` prima di essa, nello stesso elemento. Lo spazio che separa le due parole sta fuori dallo `span`: dentro, il calcolo del nome accessibile lo può scartare e le due parole si attaccano. Alternativa scartata: un `aria-label` sul `button`, che dovrebbe ripetere a mano descrizione e importo e rischia di divergere dal testo visibile (WCAG 2.5.3, etichetta nel nome).

**Un solo elemento di testo, corpo normale.** La colonna diventa un unico `span` con `min-w-0 flex-1 line-clamp-2 wrap-break-word`, colore del testo. Il corpo piccolo grigio serviva a subordinare la descrizione al nome: senza il nome non serve più, e il corpo normale si legge meglio.

## Risks / Trade-offs

- [Le righe con descrizione si riconoscono solo dall'icona] → l'icona è diversa per ogni categoria e la categoria intera si vede nella modifica e nella vista Categorie; da provare sul telefono con dati veri.
- [La regola "il nome della categoria resta sempre scritto" di `openspec/design.md` non vale più per l'elenco] → si aggiorna nella sezione "Categorie" e nella regola 3 dei grafici, che resta valida per la vista Categorie.
