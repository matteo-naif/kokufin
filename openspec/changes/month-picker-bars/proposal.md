# Proposal

## Why

"Vai al mese" oggi è una griglia di nomi: per capire com'è andato un mese bisogna aprirlo. Una piccola barra per mese fa vedere a colpo d'occhio dove le spese hanno mangiato il risparmio.

## What Changes

- Ogni mese con entrate mostra una barra unica: Necessità, Desideri e, vuoto, ciò che resta. Vale le entrate di quel mese.
- La spesa che intacca la quota del Risparmio è a righe rosse. Un'icona di avviso segnala i mesi con un budget superato o l'obiettivo di risparmio mancato.
- Un mese con movimenti ma senza entrate dice "nessuna entrata". Un mese senza movimenti ha solo il nome.
- Sotto la griglia una legenda dice l'ordine e i colori.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: contenuto delle celle di "Vai al mese".

## Impact

- `src/data/db.ts` (lettura dei movimenti di un anno), `src/features/month/MonthPickerDialog.tsx`, nuovo `miniBar.ts`.
- `openspec/design.md`: eccezione alla regola "niente legenda". `README.md`.
