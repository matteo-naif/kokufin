# Tasks

## 1. Dati di esempio

- [x] 1.1 Test e codice di `sampleTransactions` in `src/data/sampleData.ts`: sei mesi, nessuna data futura anche il primo giorno del mese, categorie valide, mesi con gli stati previsti, a cavallo dell'anno
- [x] 1.2 Test e codice della sezione in `BackupScreen`: conferma con il conteggio di `reset-data`, caricamento diretto senza movimenti, impostazioni conservate, ritorno al mese corrente con il toast
- [x] 1.3 Test e codice dell'invito in `MonthScreen`: solo nel web e solo senza movimenti in tutto il database, avviso sui dati, caricamento senza conferma, mese corrente, toast e focus sulla tab scelta

## 2. APK nelle release

- [x] 2.1 Scrivere `.github/workflows/release.yml` come da design; controllare la sintassi con `actionlint`
- [x] 2.2 L'utente aggiunge il segreto `DEBUG_KEYSTORE_BASE64` su GitHub, dalla sua `~/.android/debug.keystore`
- [ ] 2.3 Alla release 0.8.0: verificare che l'APK sia allegato e si installi sopra la 0.7.0 generata in locale senza perdere i dati

## 3. Documentazione

- [x] 3.1 `README.md`: installazione dall'ultima release, avviso di Android, dati di esempio, anche nella demo web; `openspec/design.md`: firma, workflow, dati di esempio, invito della demo in "Pubblicazione web"

## 4. Verifica finale

- [x] 4.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate demo-release --strict` passano
- [x] 4.2 Sul telefono: caricare i dati di esempio con e senza movimenti, poi ripristinare il proprio backup; con l'app vuota l'invito della demo non compare
- [x] 4.3 Nel browser, con `npm run preview` e senza dati: invito, avviso e caricamento, in chiaro e in scuro, a 320 px e con il carattere al 200%

## Workflow follow-up

- Branch `feature/demo-release` con `git flow feature start demo-release`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish demo-release` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
