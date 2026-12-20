# Tasks

## 1. Riga dell'elenco

- [x] 1.1 In `src/features/month/MonthScreen.tsx` sostituire la colonna nome + descrizione con un solo `span` (`min-w-0 flex-1 line-clamp-2 wrap-break-word`, corpo normale) che mostra `t.note || CATEGORY_NAME.get(t.categoryId)`, con il nome della categoria in uno `span` `sr-only` prima della descrizione quando questa si vede; verificare con `npx tsc -b`
- [x] 1.2 Aggiornare e aggiungere test in `src/features/month/MonthScreen.test.tsx` per gli scenari "Riga con descrizione" (testo visibile solo la descrizione, nome accessibile che comincia con la categoria seguita dalla descrizione), "Riga senza descrizione" (anche con descrizione vuota) e "Riga che si apre"; verificare con `npm test -- src/features/month`

## 2. Documentazione

- [x] 2.1 In `openspec/design.md` aggiornare la sezione "Categorie" e la regola 3 dei grafici: nell'elenco movimenti, con la descrizione, il nome della categoria resta solo per lo screen reader; verificare rileggendo che nessuna frase dica che il nome resta sempre scritto in tutte le viste
- [x] 2.2 Aggiornare `README.md` se descrive il contenuto della riga dell'elenco; verificare rileggendo la sezione delle funzioni

## 3. Verifica finale

- [x] 3.1 Eseguire `npm run lint`, `npm run build` e `npm test`: tutti passano
- [ ] 3.2 Provare sul telefono con dati veri: righe con descrizione riconoscibili dall'icona, descrizione lunga su due righe, TalkBack legge categoria, descrizione e importo, carattere ingrandito senza sovrapposizioni

## Workflow follow-up

- Archiviare il change e segnare `compact-transaction-row` come "Fatto" in `openspec/roadmap.md`.
