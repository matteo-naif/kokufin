# Proposal

## Why

Chi trova il repository su GitHub deve poter provare l'app senza installare gli strumenti di sviluppo e senza inserire decine di movimenti a mano.

## What Changes

- A ogni tag di versione un workflow genera l'APK e lo allega alla GitHub Release.
- Nella pagina Backup, "Carica dati di esempio" mette movimenti finti su sei mesi al posto di quelli attuali.
- Il README spiega come scaricare l'APK e caricare i dati di esempio.

## Capabilities

### New Capabilities

- `releases`: APK allegato alle release.

### Modified Capabilities

- `backup`: dati di esempio.

## Impact

- `.github/workflows/release.yml`, `src/features/backup/sampleData.ts`, `BackupScreen.tsx`, `src/App.tsx`, `README.md`, `openspec/design.md`.
- Un segreto nel repository con la chiave di firma, da aggiungere a mano.
