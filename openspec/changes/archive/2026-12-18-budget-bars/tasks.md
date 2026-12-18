# Tasks

## 1. Calcoli delle barre (`bars.ts`)

- [x] 1.1 In `src/features/month/bars.test.ts` scrivere gli unit test di `barRows`, con entrate 1.000 € e percentuali 50 / 30 / 20 dove non è detto altro: mockup 1 (Necessità `left` 40.000, Desideri `left` 20.000, Risparmio `above` 60.000, larghezze 0,1 / 0,1 / 0,8 e riquadri 0,5 / 0,3 / 0,2); mockup 2 (Necessità `over` 40.000, Desideri `left` 10.000 e non 30.000, Risparmio `below` 10.000 con barra positiva); mockup 4 (Risparmio `above` 80.000, barra 1 senza `overflow`); mockup 5 (Necessità e Desideri 1.200 €: barre 1 con `overflow`, Necessità `over` 70.000, Desideri `over` 90.000, Risparmio −140.000 e `below` 160.000); mockup 6 (Risparmio −60.000, `below` 80.000 senza barra); speso uguale all'obiettivo (`left` 0, non `over`); Risparmio uguale all'obiettivo (`reached`); Risparmio a zero (`below`, senza barra); percentuali 70 / 0 / 30 senza spese Desideri (`left` 0, riquadro 0) e con Risparmio 0% e risparmio a zero (`reached`); barra uguale alle entrate (1, senza `overflow`); entrata extra 2.500 € con Necessità 500 € (barra 0,2, riquadro 0,5). Verificare con `npm test` che falliscano
- [x] 1.2 Scrivere `barRows` in `src/features/month/bars.ts` come da design (stati come unione chiusa, `idealCents` di `summary.ts`); verificare con `npm test` che i test 1.1 passino

## 2. Token dei colori

- [x] 2.1 In `src/index.css` sostituire i token `--color-waffle-*` e il blocco `.dark` del waffle con i token `--color-bar-*` del design; verificare con `npm run build` che le classi `bg-bar-*` e `border-bar-*` esistano nel CSS generato

## 3. Componente `MonthBars`

- [x] 3.1 In `src/features/month/MonthBars.test.tsx` scrivere i test di componente (jsdom) per gli scenari di `specs/monthly-overview`: riga Entrate; testi di stato e "speso / obiettivo" dei tre bucket nei casi dei mockup 1, 2, 4, 6; "Restano 100,00 €" per Desideri nel mockup 2; nessuna percentuale nei nomi; "Obiettivo raggiunto"; "Hai speso 1.400,00 € più delle entrate" (mockup 5, importo oltre mille) e "−600,00 € / 200,00 €" con il segno U+2212; nessun avviso sotto le Entrate con spese entro le entrate; larghezze in stile di barra e riquadro; righe rosse sulle barre `over` e sul Risparmio `below` positivo, bordo rosso sul riquadro del Risparmio ≤ 0; sfumatura solo con `overflow`; `WarningIcon` solo sugli stati negativi e sull'avviso Entrate; entrate a zero con "Nessuna entrata: obiettivi non calcolabili", importi spesi, "Non calcolabile", nessuna barra, pulsante "Aggiungi entrata" che chiama `onAddIncome`; frasi `sr-only` ("Necessità, 900,00 € su 500,00 €, sforato di 400,00 €", "Risparmio, 800,00 € su 200,00 €, +600,00 € sull'obiettivo", "Necessità, 100,00 €", "Risparmio, non calcolabile"), parte visibile con `aria-hidden`, nessun elemento focalizzabile nelle righe; `motion-reduce:transition-none` su barra e riquadro; controllo axe. Verificare con `npm test` che falliscano
- [x] 3.2 Scrivere `src/features/month/MonthBars.tsx` come da design (contenitore al 100%, barra e riquadro sovrapposti, filo bianco attorno al riquadro, righe e sfumatura con i token, ramo senza entrate, frasi `sr-only`, transizione); verificare con `npm test` che i test 3.1 passino
- [x] 3.3 In `MonthScreen.tsx` sostituire `<MonthWaffle>` con `<MonthBars>` senza `closed`; togliere gli import rimasti senza uso (`isMonthClosed` se non serve più) e aggiornare i commenti che parlano del waffle; aggiornare `MonthScreen.test.tsx` (barre sopra le tab, nessuna griglia di caselle, intestazione e barre visibili nel tab Categorie). Verificare con `npm test` e `npm run lint`
- [x] 3.4 Cancellare `MonthWaffle.tsx`, `MonthWaffle.test.tsx`, `waffle.ts`, `waffle.test.ts`, `MonthWaffle.browser.test.tsx` e i suoi screenshot in `__screenshots__/`; verificare con `grep -rn "waffle\|Waffle" src` che non resti nulla e con `npm test` e `npm run build` che passino

## 4. Screenshot

- [x] 4.1 Scrivere `src/features/month/MonthBars.browser.test.tsx` con `toMatchScreenshot` a 360 px per i sei mockup di `openspec/mockups/budget-bars/`, barra uguale alle entrate, percentuali 70 / 0 / 30, 320 px, carattere al 200% e scala di grigi. Generare i riferimenti, controllarli a vista con l'utente uno per uno (bordo del riquadro visibile sopra la barra del Risparmio, righe rosse distinguibili in grigio, sfumatura) e salvarli; verificare che una seconda esecuzione di `npm run test:screenshots` passi
- [x] 4.2 Misurare con uno strumento i contrasti dei colori usati (bordo `#857768` su bianco, filo bianco su `#B07C52` e `#991B1B`, righe `#991B1B`/`#FEF2F2`, `#B07C52` su bianco) e annotarli in `openspec/design.md`

## 5. Documentazione

- [x] 5.1 `openspec/design.md`: sezione "Waffle del mese" riscritta come "Barre del mese" (scala, riquadro, stati, testi, mese senza entrate, accessibilità); "Design system" (token delle barre, colori e contrasti al posto di quelli del waffle, secondo uso del rosso Errore esteso agli stati negativi delle barre); "Stack" (niente griglia CSS per il waffle); "Struttura del codice" (`MonthBars`, `bars.ts`); "Icone" (`WarningIcon` negli stati negativi delle barre e nell'avviso Entrate); regole 1, 4 e 6 dei grafici senza le eccezioni del waffle, con il riquadro e le righe rosse come elementi ammessi. Verificare con `grep -n -i "waffle\|casell" openspec/design.md` che restino solo riferimenti storici voluti
- [x] 5.2 `README.md`: descrizione del riepilogo del mese con le barre e la riga "Divide il dettaglio in due tab, sotto le barre"; descrizione di `npm run test:screenshots`. Verificare con `grep -n -i "waffle\|casell" README.md` che non resti nulla
- [x] 5.3 Aggiornare lo stato di `budget-bars` in `openspec/roadmap.md` a "In corso"; verificare rileggendo la tabella

## 6. Verifica d'insieme

- [x] 6.1 Eseguire `npm test`, `npm run test:screenshots`, `npm run lint`, `npm run build` e `openspec validate budget-bars`; verificare che passino tutti
- [x] 6.2 Generare l'APK con `npm run apk` e provare sul telefono con dati veri: inizio mese, uno sforamento, Risparmio negativo, entrate a zero con "Aggiungi entrata", un movimento in un mese chiuso (toast). Con TalkBack: una frase per bucket, barre non lette. Con il carattere al massimo: niente testo sovrapposto. In scala di grigi (opzioni sviluppatore): stati negativi riconoscibili. Con la riduzione delle animazioni: nessuna transizione. Lo swipe del mese funziona partendo dalle barre. Annotare l'esito nel design

## Workflow follow-up

- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish budget-bars` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e aggiornare lo stato in `openspec/roadmap.md` a "Fatto".
