# Proposal

## Why

Su Android, quando si apre un dialog, TalkBack legge il titolo due volte. Con i dialog nuovi della 0.8.0, più lunghi, la ripetizione pesa di più.

## What Changes

- Il titolo di ogni dialog viene letto una volta sola all'apertura.
- Se nessuna prova lo ottiene senza peggiorare altro, il comportamento attuale resta e il limite si documenta.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `accessibility`: lettura dei dialog.

## Impact

- Nuovo `src/components/ModalDialog.tsx`, su Base UI (già tra le dipendenze); lo usano `src/components/ConfirmDialog.tsx` e `src/features/month/MonthPickerDialog.tsx`.
- `src/lib/backButton.ts`, `src/components/styles.ts`, i test dei dialog, `openspec/design.md`.
