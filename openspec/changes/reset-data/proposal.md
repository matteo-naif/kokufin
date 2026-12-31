# Proposal

## Why

Chi ha provato l'app con dati finti, o vuole ripartire, oggi deve disinstallarla o eliminare i movimenti uno a uno.

## What Changes

- Nella pagina Backup, sezione "Cancella i movimenti" con due pulsanti: "Esporta e cancella" e "Cancella senza backup".
- Ogni pulsante ha la sua conferma, che dice quanti movimenti e quanti mesi si perdono.
- Con "Esporta e cancella", se il backup non viene salvato non si cancella nulla.
- Percentuali, suoni e tema restano.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `backup`: cancellazione dei movimenti.
- `settings`: descrizione della voce "Backup".

## Impact

- `src/features/backup/BackupScreen.tsx`, `backup.ts`, `src/components/ConfirmDialog.tsx`, `src/App.tsx`.
- `openspec/design.md`, `README.md`.
