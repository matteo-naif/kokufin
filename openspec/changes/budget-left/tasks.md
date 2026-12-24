# Tasks

## 1. Calcoli

- [x] 1.1 Rinominare `bars.ts` e il suo test in `budget.ts` e `budget.test.ts`; scrivere i test di `budgetRows` con entrate 1.850 € e 50 / 30 / 20: 808,70 € e 353,89 € spesi (resti 116,30 € e 201,11 €), 1.300 € e 700 € (oltre 375 € e 145 €, Risparmio −150 €), 1.500 € e 100 € (Desideri: resto 250 €, budget rimasto 455 €), speso uguale al budget, 70 / 0 / 30 con e senza spese Desideri, spese oltre le entrate (frazioni ferme a 1). Verificare con `npm test` che falliscano
- [x] 1.2 Scrivere `budgetRows` come da design; verificare che i test 1.1 passino

## 2. Componente

- [x] 2.1 Scrivere `MonthBudget.test.tsx` con gli scenari di `specs/monthly-overview`: testi dei cinque casi della tabella, "non spesi" a mese chiuso, note, icona solo oltre il budget, larghezze e tacca in stile, riquadro del Risparmio, "Aggiungi entrata", frasi `sr-only`, controllo axe. Verificare che falliscano
- [x] 2.2 Scrivere `MonthBudget.tsx` al posto di `MonthBars.tsx`, con la prop `closed` da `isMonthClosed`; aggiornare `MonthScreen.tsx`; verificare che i test passino e che `grep -rn "MonthBars\|barRows" src` non trovi nulla
- [x] 2.3 Togliere da `src/index.css` i token non più usati; verificare con `npm run build`

## 3. Screenshot

- [x] 3.1 Sostituire `MonthBars.browser.test.tsx` con `MonthBudget.browser.test.tsx`: mese aperto, oltre il budget, budget finito, entrate insufficienti, senza entrate, budget 0%, importi grandi, 320 px, carattere al 200%, scala di grigi. Controllare i riferimenti con l'utente uno per uno

## 4. Documentazione

- [x] 4.1 `openspec/design.md`: riscrivere "Barre del mese" come "Quanto resta"; aggiornare palette, "Icone", "Struttura del codice" e le regole 1, 4 e 6 dei grafici (Necessità e Desideri ora hanno due tinte; la tacca è ammessa)
- [x] 4.2 `README.md`: descrizione del riepilogo del mese

## 5. Verifica finale

- [x] 5.1 `npm run lint`, `npm run build`, `npm test`, `npm run test:screenshots` e `npx openspec validate budget-left --strict` passano
- [x] 5.2 Sul telefono, con dati veri: mese aperto, chiuso e senza entrate; TalkBack legge una frase per bucket; carattere al massimo; scala di grigi; riduzione delle animazioni

## Workflow follow-up

- Branch `feature/budget-left` con `git flow feature start budget-left`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish budget-left` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
