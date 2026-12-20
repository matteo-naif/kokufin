# Proposal

## Why

Con `category-icons` il campo Categoria del form è diventato un select Base UI: valore a sinistra, chevron in fondo a destra. Il campo Data, subito sotto, è ancora un `<input type="date">` con la resa di Chrome per Android, quindi i due campi non sembrano dello stesso form. Il change chiude la differenza prima del tema scuro, che dovrà colorare un solo tipo di campo.

## What Changes

- Il campo Data diventa un selettore di date sul modello del Date Picker di shadcn nella variante Base UI (https://ui.shadcn.com/docs/components/base/date-picker): un pulsante con l'aspetto del campo Categoria apre un popover con un calendario. Scelta dell'utente del 2026-12-20, per coerenza con il select delle categorie.
- Il campo chiuso mostra la data scritta in italiano ("20 dicembre 2026") a sinistra e `CalendarBlankIcon` in fondo a destra, con altezza, padding, font e bordo del campo Categoria.
- Il calendario è in italiano, con la settimana che parte da lunedì, il mese e l'anno in alto e le frecce per il mese precedente e successivo. Toccare un giorno lo sceglie, chiude il calendario e riporta il focus sul campo.
- Il tasto Indietro di Android con il calendario aperto lo chiude e resta nel form, come per la lista delle categorie.
- Nuova dipendenza: `react-day-picker` (con `date-fns`, che porta con sé). Base UI c'è già.
- Prima del codice definitivo, un prototipo da provare sul telefono con TalkBack e con il carattere ingrandito. Se non supera la prova, si ripiega sul campo nativo con lo stile del campo Categoria e `CalendarBlankIcon`.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `transactions`: il requisito "Registrare un movimento" aggiunge lo scenario "Scelta della data" (campo, calendario, accessibilità, Indietro).

## Impact

- Codice: `src/features/transactions/TransactionForm.tsx`, nuovo componente generico `src/components/DatePicker.tsx`, `src/components/Field.tsx` (id sull'etichetta), `src/lib/backButton.ts`, `src/lib/dates.ts` (testo della data).
- Test: `TransactionForm.test.tsx` (i test che oggi scrivono nell'`input` con `fireEvent.change`), `backButton.test.ts`, `dates.test.ts`.
- Dipendenze: `react-day-picker` in `package.json`.
- Documentazione: `openspec/design.md` (Stack, Categorie o nuova sezione sul form, Tasto Indietro, Icone), `README.md` se elenca le dipendenze o descrive il form.
