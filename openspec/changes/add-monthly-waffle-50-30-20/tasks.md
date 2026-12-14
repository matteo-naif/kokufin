# Tasks

## 1. Avvio

- [x] 1.1 Aprire il branch con `git flow feature start add-monthly-waffle-50-30-20` da `develop`; verificare con `git branch --show-current` che sia `feature/add-monthly-waffle-50-30-20`
- [x] 1.2 Aggiungere il change a `openspec/roadmap.md` nella release scelta dall'utente; verificare rileggendo la tabella

## 2. Nomi dei bucket e default

- [x] 2.1 Aggiornare i test che cercano "Spese essenziali", "Spese di piacere" e "Risparmi" (form, vista Categorie, Preferenze, mese) ai nomi "Necessità", "Desideri" e "Risparmio"; aggiungere in un test delle Preferenze il default 50 / 30 / 20 senza impostazioni salvate e il caso 30 / 20 / 50 già salvato. Verificare con `npm test` che falliscano
- [x] 2.2 Cambiare i `name` di `BUCKETS` in `src/config/categories.ts` e `DEFAULT_SETTINGS.idealPct` in `src/data/db.ts`; verificare con `npm test` che i test 2.1 passino

## 3. Mese chiuso

- [x] 3.1 In `src/lib/dates.test.ts` aggiungere i test di `isMonthClosed`: novembre 2026 chiuso il 14 e il 1° dicembre 2026, dicembre aperto il 31 dicembre, gennaio 2027 (futuro) aperto, dicembre 2025 chiuso a gennaio 2026. Verificare che falliscano
- [x] 3.2 Scrivere `isMonthClosed` in `src/lib/dates.ts` come da design; verificare con `npm test`

## 4. Algoritmo delle caselle (`waffle.ts`)

- [x] 4.1 In `src/features/month/waffle.test.ts` scrivere gli unit test di `assignSquares`, con entrate 2.000 € e percentuali 50 / 30 / 20 dove non è detto altro: inizio mese (100 caselle vuote, `remainingUnits` 100, valore della casella 2.000 centesimi); spesa di 5 € (un segmento da 0,25 nella casella 0); partenza delle zone (Desideri dalla casella 50, indice 0); Necessità 1.300 € e Desideri 500 € (sforamento nelle caselle 75–89 con `invading`, 90–99 vuote); Necessità 1.100 € e Desideri 700 € (80–84 Necessità, 85–89 Desideri); Necessità 200 € e Desideri 1.700 € (81–100 e poi 11–45 in numerazione da 1, 46–50 vuote); zona al limite (nessun `invading`); oltre le entrate di 5 e di 20 caselle (`overIncomeUnits` 5 e 20, griglia piena); percentuali 35 / 25 / 40 e 70 / 0 / 30 (`zones`); 333,33 € su 3.000 € (11 piene e la dodicesima a ≈ 0,111, nessun segmento sotto `EPS`); entrata extra (2.500 €: 500 € di Necessità occupano 20 caselle). Proprietà su un insieme di casi: somma dei segmenti = `min(u.essentials + u.pleasure, 100)`, nessuna casella oltre 1, nessuno sforamento in una zona precedente finché una successiva ha spazio. Verificare con `npm test` che falliscano
- [x] 4.2 Scrivere `assignSquares` in `src/features/month/waffle.ts` come da design (unità, zone, versamento con `pour`, sforamento in avanti e poi dall'inizio, `EPS`); verificare con `npm test` che i test 4.1 passino
- [x] 4.3 Nello stesso file di test aggiungere i test di `zoneTexts`: "Restano" limitati dai soldi rimasti (1.000 €, Necessità 850 €: Desideri 15.000 centesimi), zona al limite (`left` 0), sforamento di 10.000 centesimi, zona Risparmio intatta e intaccata (20.000 centesimi; limitata a 40.000 con spese 2.400 €), rimasto negativo, mese chiuso in regola (60.000, 30%, `reached`) e sotto l'obiettivo (39.600, 19%, non `reached`), confronto esatto al 20% preciso. Verificare che falliscano
- [x] 4.4 Scrivere `zoneTexts` in `waffle.ts`, riusando `idealCents` di `summary.ts`; verificare con `npm test`

## 5. Token dei colori

- [x] 5.1 Aggiungere in `src/index.css` i token del waffle nel tema chiaro (`@theme`) e nel blocco `.dark`, come nella tabella del design; verificare con `npm run build` che le classi `bg-waffle-*` esistano nel CSS generato

## 6. Componente `MonthWaffle`

- [x] 6.1 In `src/features/month/MonthWaffle.test.tsx` scrivere i test di componente (jsdom) per gli scenari di `specs/monthly-overview`: intestazione con "Entrate 2.000,00 €" e "1 casella = 20,00 €"; intestazioni e testi delle tre zone a inizio mese; larghezza in stile del segmento per la spesa di 5 € (25%); classe a righe sui segmenti di sforamento; "Oltre le entrate" con 5 caselle e con 10 caselle più "+400,00 € oltre le entrate"; sezione assente senza sforamento; "Rimasto finora −100,00 €" con il segno U+2212; mese chiuso con "Risparmio 600,00 €" e "30% delle entrate, obiettivo raggiunto"; entrate a zero con bordo tratteggiato, testo "Spese registrate: 120,00 €…" e pulsante "Aggiungi entrata"; lettura per lo screen reader di una frase per zona ("Necessità, 1.100,00 € su 1.000,00 €, 100,00 € oltre il 50%"), griglie con `aria-hidden`, nessun elemento della zona focalizzabile; icona di avviso solo sugli sforamenti; classe `motion-reduce:transition-none` sui segmenti; controllo axe. Verificare con `npm test` che falliscano
- [x] 6.2 Scrivere `src/features/month/MonthWaffle.tsx` come da design (blocchi per zona, segmenti da sinistra, righe diagonali con i token, sezione "Oltre le entrate", stato senza entrate, frasi `sr-only`, transizione); verificare con `npm test` che i test 6.1 passino
- [x] 6.3 In `MonthScreen.tsx` sostituire barre, tacche, righe di stato e invito senza entrate con `<MonthWaffle>`, passando `closed` da `isMonthClosed`; togliere gli import rimasti senza uso; aggiornare `MonthScreen.test.tsx` (niente barre, waffle sopra le tab, tab e swipe come prima). Verificare con `npm test` e `npm run lint`

## 7. Form del movimento

- [x] 7.1 In `TransactionForm.test.tsx` aggiungere i test: con data fissata al 14 dicembre 2026, una spesa del 28 novembre mostra il toast "Movimento salvato. Mese aggiornato: novembre 2026"; un'entrata del 30 novembre lo stesso; una spesa di dicembre solo "Movimento salvato"; con `history.state` `{ kind: 'income' }` il form nuovo parte con "Entrata" scelto, solo categorie delle entrate e focus sull'importo; dal FAB parte con "Spesa". Verificare che falliscano
- [x] 7.2 Implementare in `TransactionForm.tsx` il toast con `isMonthClosed` e il tipo iniziale da `history.state`; collegare "Aggiungi entrata" a `navigate('/transactions/new', { state: { kind: 'income' } })`; verificare con `npm test`

## 8. Screenshot dei casi limite

- [x] 8.1 Installare `@vitest/browser-playwright` e Playwright (Chromium) come dipendenze di sviluppo; configurare un progetto Vitest browser per `*.browser.test.tsx` e lo script `npm run test:screenshots`, lasciando `npm test` su jsdom; verificare che `npm test` dia lo stesso numero di test di prima e che `npm run test:screenshots` parta senza test
- [x] 8.2 Scrivere `src/features/month/MonthWaffle.browser.test.tsx` con `toMatchScreenshot` a 360 px di larghezza per: inizio mese, mese chiuso in regola, cascata Necessità → Desideri → Risparmio, ritorno all'inizio della griglia, oltre le entrate con 5 e con 20 caselle, spesa minore di una casella, entrate a zero, percentuali 35 / 25 / 40, tema scuro (classe `.dark` sulla radice) con sforamento di Necessità, la cascata a 320 px e a 412 px (griglia larga quanto il testo). Generare i riferimenti, controllarli a vista uno per uno con l'utente e salvarli nel repository; verificare che una seconda esecuzione passi
- [x] 8.3 Misurare con uno strumento il contrasto del bordo delle caselle vuote e delle righe diagonali nei due temi; annotare i valori in `openspec/design.md`

## 9. Documentazione

- [x] 9.1 `openspec/design.md`: "Modello dati" (default 50 / 30 / 20), "Calcolo ideale e stato dei bucket" riscritta per il waffle (zone, cascata, testi, mese chiuso), "Design system" (token del waffle, terzo uso del rosso Errore), "Regole per i grafici" (eccezioni motivate alle regole 1, 4 e 6), "Icone" (`WarningIcon` anche nel waffle), "Struttura del codice" (`waffle.ts`, `MonthWaffle`, `isMonthClosed` in `lib/dates.ts`), "Stack" (browser mode di Vitest per gli screenshot). Verificare con `grep -n "barre dei bucket\|Spese essenziali\|30 / 20 / 50" openspec/design.md` che non restino riferimenti superati
- [x] 9.2 `README.md`: tabella dei bucket con "Necessità", "Desideri", "Risparmio" e 50 / 30 / 20, descrizione del riepilogo con il waffle, comando `npm run test:screenshots`; verificare con `grep -n "Essenziali\|barra" README.md`

## 10. Verifica d'insieme

- [x] 10.1 Eseguire `npm test`, `npm run test:screenshots`, `npm run lint`, `npm run build` e `openspec validate add-monthly-waffle-50-30-20 --strict`; verificare che passino tutti
- [x] 10.2 Generare l'APK con `npm run apk` e provare sul telefono con dati veri: waffle a inizio mese, uno sforamento, un mese chiuso, entrate a zero con "Aggiungi entrata", un movimento salvato in un mese chiuso. Con TalkBack: una frase per zona, caselle non lette. Con il carattere al massimo: niente testo sovrapposto. Con la riduzione delle animazioni: nessuna transizione. Verificare che lo swipe del mese funzioni anche partendo dal waffle; annotare l'esito nel design

## Workflow follow-up

- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish add-monthly-waffle-50-30-20` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e aggiornare lo stato in `openspec/roadmap.md`.
