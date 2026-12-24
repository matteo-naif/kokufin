# Tasks

## 1. Dati di esempio

- [ ] 1.1 Test e codice di `sampleTransactions`: sei mesi, nessuna data futura anche il primo giorno del mese, categorie valide, mesi con gli stati previsti, a cavallo dell'anno
- [ ] 1.2 Test e codice della sezione in `BackupScreen`: conferma con il conteggio di `reset-data`, caricamento diretto senza movimenti, impostazioni conservate, ritorno al mese corrente con il toast

## 2. APK nelle release

- [ ] 2.1 Scrivere `.github/workflows/release.yml` come da design; controllare la sintassi con `actionlint`
- [ ] 2.2 L'utente aggiunge il segreto `DEBUG_KEYSTORE_BASE64` su GitHub, dalla sua `~/.android/debug.keystore`
- [ ] 2.3 Alla release 0.8.0: verificare che l'APK sia allegato e si installi sopra la 0.7.0 generata in locale senza perdere i dati

## 3. Documentazione

- [ ] 3.1 `README.md`: installazione dall'ultima release, avviso di Android, dati di esempio; `openspec/design.md`: firma, workflow, dati di esempio

## 4. Verifica finale

- [ ] 4.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate demo-release --strict` passano
- [ ] 4.2 Sul telefono: caricare i dati di esempio con e senza movimenti, poi ripristinare il proprio backup

## Workflow follow-up

- Branch `feature/demo-release` con `git flow feature start demo-release`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish demo-release` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
