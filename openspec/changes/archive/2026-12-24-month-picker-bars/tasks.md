# Tasks

## 1. Dati e calcoli

- [x] 1.1 Aggiungere `transactionsInYear` in `src/data/db.ts` con un test sui confini dell'anno
- [x] 1.2 Scrivere `miniBar.test.ts`: mese entro i budget, risparmio intaccato, spese oltre le entrate, percentuali 70 / 0 / 30, entrate a zero. Poi `miniBar.ts`

## 2. Dialog

- [x] 2.1 Aggiungere a `MonthPickerDialog.test.tsx` gli scenari di `specs/monthly-overview`, compresi nomi accessibili e axe; verificare che falliscano
- [x] 2.2 Aggiungere barre, icona, "nessuna entrata" e legenda al dialog; verificare che i test passino e che quelli su focus e anno restino verdi
- [x] 2.3 Screenshot del dialog a 360 px, 320 px e con il carattere al 200% (due colonne)

## 3. Documentazione

- [x] 3.1 `openspec/design.md`: mini-grafici, calcolo, eccezione alla regola 3; `README.md`

## 4. Verifica finale

- [x] 4.1 `npm run lint`, `npm run build`, `npm test`, `npm run test:screenshots` e `npx openspec validate month-picker-bars --strict` passano
- [x] 4.2 Sul telefono: apertura fluida con un anno di dati veri, TalkBack legge mese e stato, dialog tutto visibile o scorrevole con il carattere al massimo

## Workflow follow-up

- Branch `feature/month-picker-bars` con `git flow feature start month-picker-bars`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish month-picker-bars` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
