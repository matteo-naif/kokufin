# Proposal

## Why

Dopo `category-icons` ogni riga dell'elenco movimenti dice la categoria due volte, con l'icona e con il nome scritto. Con la descrizione la riga occupa due o tre righe di testo, e l'elenco del mese si scorre più a lungo del necessario.

## What Changes

- Tra icona e importo resta una sola colonna di testo: la descrizione se c'è, altrimenti il nome della categoria. Una descrizione vuota conta come assente.
- La descrizione passa dal corpo piccolo grigio al corpo normale, con il colore del testo, al massimo su due righe; intera si legge nella modifica.
- Quando si vede la descrizione, il nome della categoria resta solo per lo screen reader, prima della descrizione: TalkBack legge categoria, descrizione e importo come oggi.
- Non cambiano il form (la descrizione resta facoltativa), la freccia a destra e la vista Categorie.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: il requisito "Elenco movimenti" descrive il contenuto della riga; si aggiungono gli scenari della riga con e senza descrizione.

## Impact

- `src/features/month/MonthScreen.tsx` e `MonthScreen.test.tsx`.
- `openspec/design.md`: sezione "Categorie" e regola 3 dei grafici, che dicono che il nome della categoria resta sempre scritto.
- `README.md`, se descrive la riga dell'elenco.
- Nessuna dipendenza nuova, nessun cambiamento ai dati o al backup.
