# Tasks

## 1. Prove sul telefono

- [x] 1.1 Registrare il comportamento attuale di tutti i dialog della 0.8.0, con le versioni di Android, WebView e TalkBack
- [x] 1.2 Provare le soluzioni del design in ordine e annotare l'esito di ognuna nel design

## 2. Esito

- [x] 2.1 Se una prova funziona: applicarla ai due dialog, con test su nome accessibile, focus iniziale e axe
- [x] 2.2 (non si applica: la prova 4 funziona) Se nessuna funziona: togliere il delta di spec, documentare il limite in `openspec/design.md` e chiudere il change con `openspec archive talkback-dialog --skip-specs`

## 3. Verifica finale

- [x] 3.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate talkback-dialog --strict` passano
- [x] 3.2 Aggiornare le note di `talkback-dialog` in `openspec/roadmap.md`

## Workflow follow-up

- Branch `feature/talkback-dialog` con `git flow feature start talkback-dialog`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish talkback-dialog` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
