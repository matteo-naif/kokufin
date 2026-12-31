# Tasks

## 1. Salvataggio al tocco

- [x] 1.1 Riscrivere i test di `PreferencesScreen` sugli scenari di `specs/settings` e `specs/sounds`: modello, regolatore e suoni salvati al tocco, due tocchi rapidi che valgono due passi, uscita senza perdere la scelta, nessun pulsante "Salva" né toast. Verificare che falliscano
- [x] 1.2 In `PreferencesScreen` sostituire react-hook-form con lo stato locale e la scrittura a ogni scelta; togliere "Salva", la linea che lo separa, il toast e `onSaved`, anche in `App.tsx`. Verificare che i test di 1.1 passino
- [x] 1.3 Test e codice della memoria di "Su misura": 35 / 25 / 40, poi "Equilibrio", poi "Su misura" riporta 35 / 25 / 40; senza valori su misura si parte dal modello scelto prima. Verificare che i test passino
- [x] 1.4 In `App.test.tsx` provare "Salva" da una vista aperta direttamente con il form del movimento, e sostituire il test "Salva in Preferenze torna al mese" con: scelta di un modello, Indietro fino al mese, riepilogo con le nuove percentuali. Verificare che i test passino
- [x] 1.5 Aggiornare `openspec/design.md` ("Divisione delle entrate": scelta al tocco, memoria di "Su misura", niente "Salva", mockup superati su questo punto) e `README.md` (la scelta vale subito). Verificare con `grep` che non parlino più di "Salva" in Preferenze

## 2. Spec dei suoni

- [x] 2.1 In `openspec/design.md`, alla voce sui suoni, aggiungere i file usati: `click_002` per "+", `confirmation_001` per Salva, `drop_002` per Elimina. Verificare che corrispondano a `src/lib/sound.ts`

## 3. Verifica finale

- [x] 3.1 `npm run lint`, `npm run build`, `npm test`, `npm run test:screenshots` e `npx openspec validate instant-preferences --strict` passano
- [x] 3.2 Sul telefono, solo Preferenze: TalkBack annuncia una volta sola modello, passo del regolatore e interruttore; la scelta resta dopo la chiusura dell'app

## Workflow follow-up

- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish instant-preferences` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`. Dopo l'archiviazione `npx openspec validate --specs --strict` deve passare, compresa `sounds`.
