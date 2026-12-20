# Tasks

## 1. Avvio

- [x] 1.1 Aprire il branch con `git flow feature start date-field` da `develop`; verificare con `git branch --show-current` che sia `feature/date-field`

## 2. Prototipo del selettore con Base UI e react-day-picker

- [x] 2.1 Installare `react-day-picker` e sostituire nel form, solo per la prova, l'`<input type="date">` con il Popover di Base UI e `DayPicker` come da design (trigger con `inputClass` e `CalendarBlankIcon`, calendario in italiano, giorni da 44 px). Nessun test. Verificare con `npm run dev` che si apra, che la scelta compaia nel campo e che il movimento si salvi con quella data
- [x] 2.2 Estendere il selettore di `handleBackButton` a `[role="dialog"][data-open]`, quanto basta per il criterio 3; verificare a mano nel browser che Esc chiuda il calendario
- [x] 2.3 Generare l'APK con `npm run apk` e provare sul telefono i cinque criteri del design
- [x] 2.4 Scrivere l'esito nel design, sotto "Prototipo", con data e criteri non superati; scegliere la strada A o B con l'utente. Togliere il codice del prototipo (`git restore` dei file toccati; con la strada B anche `npm uninstall react-day-picker`); verificare con `git status` che restino solo i file del change e, con la strada A, `package.json` e `package-lock.json`

## 3. Testo della data

- [x] 3.1 In `src/lib/dates.test.ts` aggiungere i test di `dateLabel`: `'2026-12-20'` → "20 dicembre 2026", `'2026-01-01'` → "1 gennaio 2026". Verificare con `npm test` che falliscano, poi aggiungere `dateLabel` in `src/lib/dates.ts` e verificare che passino

## 4. Campo Data

Si esegue solo il gruppo della strada scelta al task 2.4 e si segna l'altro come non applicabile nel design.

### Strada A: Popover e DayPicker

- [x] 4.A1 In `src/lib/backButton.test.ts` aggiungere il test: con il popup di un popover aperto (`role="dialog"` e `data-open`) Indietro manda Esc e non chiama `history.back` né `exitApp`; con lo stesso popup chiuso (`data-closed`) Indietro torna indietro. Verificare che fallisca, poi estendere `handleBackButton` e aggiornarne il commento; verificare con `npm test`
- [x] 4.A2 In `TransactionForm.test.tsx` riscrivere i test della data: il campo "Data" ha nome "Data 14 dicembre 2026" e mostra la data di oggi; aprendolo compare la griglia del mese con il giorno scelto selezionato; scegliendo il 28 novembre (freccia "mese precedente" e giorno) il calendario si chiude, il focus torna sul campo e il nome diventa "Data 28 novembre 2026"; in modifica di un movimento del 3 novembre il calendario si apre su novembre; controllo axe con il calendario aperto. Sostituire il `fireEvent.change` del test "Movimento in un mese chiuso" con la scelta dal calendario e adattare "Ordine dei campi". Verificare che falliscano
- [x] 4.A3 Aggiungere `id={`${id}-label`}` all'etichetta di `Field`; creare `src/components/DatePicker.tsx` e usarlo nel form con `Controller`, come da design; verificare con `npm test` che passino i test 4.A2 e tutti gli altri del form
- [x] 4.A4 Controllare con `npm run dev` che, uno sotto l'altro, i campi Categoria e Data abbiano la stessa altezza, lo stesso bordo e l'icona allineata a destra

### Strada B: campo nativo con stile

- (non applicato, strada A) 4.B1 In `TransactionForm.test.tsx` aggiungere il test: il campo "Data" è ancora un `input` di tipo `date` e ha accanto un'icona `aria-hidden`. Verificare che fallisca
- (non applicato, strada A) 4.B2 In `TransactionForm.tsx` avvolgere l'`input` in un `div relative` con `CalendarBlankIcon` a destra (`pointer-events-none`), nascondere l'indicatore del browser (`::-webkit-calendar-picker-indicator`), allineare il testo a sinistra e aprire il selettore con `showPicker()` al tocco; verificare con `npm test` e a vista con `npm run dev`
- (non applicato, strada A) 4.B3 Aggiornare il delta `specs/transactions/spec.md`: lo scenario "Scelta della data" descrive il selettore di sistema al posto del calendario; verificare con `openspec validate date-field`

## 5. Documentazione

- [x] 5.1 `openspec/design.md`: in "Categorie" (o in una sezione sul form) descrivere il campo Data, con il motivo e l'esito della prova; in "Icone" aggiungere `CalendarBlankIcon`. Con la strada A anche: react-day-picker in "Stack" accanto a Base UI, il popover in "Tasto Indietro", `DatePicker` in "Struttura del codice". Verificare rileggendo le sezioni
- [x] 5.2 `README.md`: con la strada A aggiungere react-day-picker se il README elenca le dipendenze; aggiornare la descrizione del form se parla del campo Data; verificare con `grep -n -i "data\|react-day-picker" README.md`

## 6. Verifica d'insieme

- [x] 6.1 Eseguire `npm run lint`, `npm test`, `npm run build` e `openspec validate date-field --strict` senza errori; annotare la crescita del bundle (2026-12-20: `index.js` da 637 a 744 kB, gzip da 200 a 232 kB, cioè +31 kB compressi per react-day-picker e date-fns)
- [x] 6.2 Provare sul telefono con `npm run apk` la versione definitiva: i cinque criteri del prototipo, un movimento salvato in un mese chiuso con il toast, la modifica di un movimento vecchio

## Workflow follow-up

- A fine lavoro elencare i file toccati e proporre il messaggio di commit; commit, `git flow feature finish date-field` e archiviazione solo su richiesta.
- Dopo l'archiviazione segnare `date-field` come "Fatto" in `openspec/roadmap.md`.
