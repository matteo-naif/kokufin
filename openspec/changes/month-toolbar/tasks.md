# Tasks

## 1. Barra del mese

- [x] 1.1 Scrivere `MonthToolbar.test.tsx`: nomi dei pulsanti, freccia "successivo" con `aria-disabled` al mese corrente che non cambia mese, pulsante "Dic" solo fuori dal mese corrente, focus su "precedente" dopo "Dic", controllo axe. Verificare che falliscano
- [x] 1.2 Scrivere `src/features/month/MonthToolbar.tsx` come da design e verificare che i test passino
- [x] 1.3 In `MonthScreen.tsx` togliere `nav` e pulsante dal titolo, togliere `AddFab`, aggiungere barra e "+", con il suono di oggi; `returnFocusRef` del dialog è il pulsante del calendario. Aggiornare i test esistenti

## 2. Intestazione e fasce fisse

- [x] 2.1 `aria-live` sull'`h1`; riga fissa con il nome del mese dopo 48 px di scroll; test che la riga compare, scompare e ha `aria-hidden`
- [x] 2.2 Aggiungere a `Tabs` la posizione sticky sotto la riga fissa, senza che il componente conosca il mese; tab alte 48 px
- [x] 2.3 Aggiornare `scroll-padding` in `src/index.css` e il fondo della pagina; verificare nel browser, con Tab da una riga all'altra, che nessun elemento a fuoco resti coperto

## 3. Swipe e toast

- [x] 3.1 Fermare in `useMonthSwipe` lo swipe verso il mese successivo dal mese corrente e dai mesi futuri; test per i due casi e per lo swipe all'indietro da un mese futuro
- [x] 3.2 Spostare i toast sopra la barra nella schermata del mese; verificare che non coprano barra e "+"

## 4. Documentazione

- [x] 4.1 `openspec/design.md`: barra del mese, misure in px e motivo, icone in uso (`CalendarBlankIcon` nella barra, `CaretDownIcon` non più nel titolo); `README.md`: come si cambia mese

## 5. Verifica finale

- [x] 5.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate month-toolbar --strict` passano
- [ ] 5.2 Sul telefono: barra sopra la barra dei gesti di Android, uso con una mano, 320 px con "Dic" visibile, carattere al massimo, TalkBack annuncia il nuovo mese una volta sola

## Workflow follow-up

- Branch `feature/month-toolbar` con `git flow feature start month-toolbar`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish month-toolbar` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
