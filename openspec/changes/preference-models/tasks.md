# Tasks

## 1. Scelta del modello

- [ ] 1.1 Riscrivere i test di `PreferencesScreen` sugli scenari di `specs/settings`: default, percentuali salvate uguali a un modello, percentuali 30 / 20 / 50 in "Su misura", scelta e salvataggio, navigazione con le frecce, axe. Verificare che falliscano
- [ ] 1.2 Estrarre in `src/components/` la barra a tratti usata da "Vai al mese"; verificare che i test del dialog restino verdi
- [ ] 1.3 Sostituire i tre campi con i riquadri; togliere totale ed errore di gruppo

## 2. Regolatori

- [ ] 2.1 Test e codice dei regolatori: passi di 5, 33 che diventa 35 e 30, limiti a 0 e al massimo, Risparmio come differenza, focus che resta sul pulsante al limite

## 3. Documentazione

- [ ] 3.1 `openspec/design.md` (modelli, regola del multiplo di 5) e `README.md` (come si cambiano le percentuali)

## 4. Verifica finale

- [ ] 4.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate preference-models --strict` passano
- [ ] 4.2 Sul telefono: TalkBack legge modello e percentuali per nome, un solo annuncio a ogni passo, carattere al massimo

## Workflow follow-up

- Branch `feature/preference-models` con `git flow feature start preference-models`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish preference-models` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
