# Tasks

## 1. Eliminazione annullabile

- [x] 1.1 Test in `App.test.tsx`: elimina, "Annulla", il movimento torna con stessi valori e stesso `id` e il riepilogo si aggiorna; verificare che falliscano
- [x] 1.2 Spostare il toast in `App` con `onDeleted` e `revision`; verificare che i test passino
- [x] 1.3 Test e codice: il toast resta dopo 10 secondi con i timer finti; si chiude con ✕, cambio di mese, apertura di form e impostazioni; non si chiude con il cambio di tab

## 2. Accessibilità

- [x] 2.1 Focus sulla tab scelta dopo eliminazione, "Annulla" e ✕; nomi accessibili e misura dei pulsanti; controllo axe con il toast aperto
- [x] 2.2 Spazio in fondo all'elenco con il toast aperto; verificare nel browser a 320 px e al 200%

## 3. Documentazione

- [x] 3.1 `openspec/design.md` (toast con azione e motivo della durata) e `README.md`

## 4. Verifica finale

- [x] 4.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate undo-delete --strict` passano
- [ ] 4.2 Sul telefono con TalkBack: il messaggio è annunciato, "Annulla" si raggiunge e funziona

## Workflow follow-up

- Branch `feature/undo-delete` con `git flow feature start undo-delete`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish undo-delete` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
