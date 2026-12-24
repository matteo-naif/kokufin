# Tasks

## 1. Icona con il cerchio

- [x] 1.1 Aggiornare `CategoryIcon.test.tsx` (colore per bucket e per le entrate, misure, `aria-hidden`, `id` sconosciuto) e poi `CategoryIcon.tsx`
- [x] 1.2 Usare il cerchio nel campo e nelle voci di `CategorySelect`; verificare i test del form

## 2. Elenco movimenti

- [x] 2.1 Aggiornare i test di `MonthScreen` sugli scenari "Riga con descrizione" e "Riga senza descrizione", poi la riga; verificare con una parola lunga senza spazi e a 320 px

## 3. Categorie

- [x] 3.1 In `summary.ts` aggiungere la classifica unica con quota, con test su ordine, arrotondamento, "meno dell'1%" e resto delle categorie
- [x] 3.2 Riscrivere `CategoryBreakdown.test.tsx` sugli scenari di `specs/category-breakdown`, poi il componente; togliere `categoryTotals` e i token `--color-chart-strong` se non li usa più nessuno

## 4. Documentazione

- [x] 4.1 `openspec/design.md`: sezione "Categorie", regole dei grafici (la ripartizione non è più un grafico a barre), colori dei bucket; `README.md`
- [ ] 4.2 All'archiviazione correggere a mano il "Purpose" di `category-breakdown`, che parla di barre e di "Essenziali e Piacere"

## 5. Verifica finale

- [x] 5.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate month-details --strict` passano
- [ ] 5.2 Sul telefono, con dati veri: elenco lungo, TalkBack su una riga con descrizione, apertura e chiusura delle altre categorie, carattere al massimo

## Workflow follow-up

- Branch `feature/month-details` con `git flow feature start month-details`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish month-details` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
