# Proposal

## Why

Chi trova il repository su GitHub deve poter provare l'app senza installare gli strumenti di sviluppo e senza inserire decine di movimenti a mano. La demo web (https://kokufin.matteonaif.it) oggi si apre vuota: chi arriva dal link non vede cosa fa l'app.

## What Changes

- A ogni tag di versione un workflow genera l'APK e lo allega alla GitHub Release.
- Nella pagina Backup, "Carica dati di esempio" mette movimenti finti su sei mesi al posto di quelli attuali.
- Solo nella versione web, quando non c'è nessun movimento, la schermata del mese propone "Carica dati di esempio" e avvisa che i dati restano nel browser e possono andare persi. Nell'APK non cambia nulla.
- Il README spiega come scaricare l'APK e caricare i dati di esempio.

## Capabilities

### New Capabilities

- `releases`: APK allegato alle release.

### Modified Capabilities

- `backup`: dati di esempio.
- `monthly-overview`: invito della demo web.

## Impact

- `.github/workflows/release.yml`, `src/data/sampleData.ts`, `BackupScreen.tsx`, `MonthScreen.tsx`, `src/App.tsx`, `README.md`, `openspec/design.md`.
- Un segreto nel repository con la chiave di firma, da aggiungere a mano.
