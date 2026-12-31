# Tasks

## 1. Esito dell'esportazione

- [x] 1.1 Far restituire a `exportData` un booleano; test per salvato, finestra chiusa ed errore; il pulsante "Esporta" si comporta come prima

## 2. Dialog

- [x] 2.1 Aggiungere a `ConfirmDialog` `description`; test su descrizione letta, focus su "Annulla", pulsanti disattivati durante l'azione; le conferme esistenti non cambiano

## 3. Cancellazione

- [x] 3.1 Funzione che cancella solo i movimenti in `backup.ts`, con un test che le impostazioni restano
- [x] 3.2 Test e codice della sezione in `BackupScreen`: conteggi, due pulsanti con la loro conferma, finestra chiusa senza salvare che non cancella nulla, stato senza movimenti
- [x] 3.3 Ritorno al mese corrente sulla tab "Movimenti"; descrizione della voce "Backup" nell'indice

## 4. Documentazione

- [x] 4.1 `openspec/design.md` (`ConfirmDialog`, usi del rosso) e `README.md`

## 5. Verifica finale

- [x] 5.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate reset-data --strict` passano
- [x] 5.2 Sul telefono: "Esporta e cancella" con salvataggio, poi con la finestra chiusa senza salvare; ripristino del file appena creato; TalkBack legge titolo e testo

## Workflow follow-up

- Branch `feature/reset-data` con `git flow feature start reset-data`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish reset-data` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
