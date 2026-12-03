# Tasks

## 1. Avvio

- [x] 1.1 Aprire il branch con `git flow feature start ux-polish` e verificare con `git branch --show-current` che sia `feature/ux-polish`

## 2. Bug delle frecce dopo lo swipe

- [x] 2.1 In `MonthScreen.test.tsx` scrivere un test che riproduce il bug: timer finti, swipe a sinistra simulato con eventi pointer `touch` oltre un quarto della larghezza, click sulla freccia "mese precedente" prima di 200 ms, avanzamento dei timer, poi il titolo deve mostrare il mese di partenza. Verificare che il test fallisca sul codice attuale; se passa, fermarsi e indagare sul telefono (vedi design)
- [x] 2.2 In `useMonthSwipe.ts` tenere l'ultimo `onSwipe` in un ref aggiornato a ogni render e chiamare il ref dal timer; verificare che il test 2.1 passi e che i test esistenti dello swipe restino verdi

## 3. Formato degli importi

- [x] 3.1 In `src/lib/money.ts` passare `formatCents` a `useGrouping: 'always'`; aggiungere in `money.test.ts` i test per `1.234,50 €`, `999,99 €` e `−1.500,00 €`, e verificare con `npm test` che passino, aggiornando i test esistenti che si aspettano importi da quattro cifre senza punto

## 4. Form del movimento

- [x] 4.1 In `TransactionForm.tsx` spostare il campo nota subito dopo l'importo, con etichetta "Descrizione (facoltativa)" e `id` invariato nel dato (`note`); aggiornare i test che usano "Nota (facoltativa)" e aggiungere un test sull'ordine dei campi (importo, descrizione, tipo, categoria, data); verificare con `npm test`
- [x] 4.2 Nel campo importo sostituire `.` con `,` mentre si scrive; test: digitando "12.5" il campo mostra "12,5" e il movimento salvato ha `amountCents: 1250`; verificare con `npm test`
- [x] 4.3 Aggiornare `README.md` ("una nota facoltativa" diventa "una descrizione facoltativa") e verificare con `grep -n -i nota README.md` che non restino riferimenti visibili alla nota

## 5. Schermata del mese

- [x] 5.1 In `MonthScreen.tsx` il pulsante del mese corrente mostra "Vai al mese corrente" e perde l'`aria-label`; aggiornare il test "Mese corrente" (nome del pulsante "Vai al mese corrente") e verificare con `npm test`
- [x] 5.2 Aggiungere `CaretRightIcon` dopo l'importo in ogni riga dell'elenco movimenti; test: il nome accessibile della riga non cambia e la riga contiene l'icona; aggiornare il commento sulla nota nel codice dove parla di "nota" visibile; verificare con `npm test`

## 6. Messaggi di errore

- [x] 6.1 Creare `src/components/ErrorMessage.tsx` (riquadro con `WarningCircleIcon`, `border-error bg-error-surface text-error`, `role="alert"`, `id` passato) e il suo test (ruolo `alert`, testo, `id`); verificare con `npm test`
- [x] 6.2 Usare `ErrorMessage` in `Field.tsx`, nel totale di `PreferencesScreen.tsx` (`pct-error`) e in `BackupScreen.tsx` (`backup-error`); aggiungere `aria-invalid:border-error` a `inputClass`; verificare con `npm test` che i test esistenti su errori e `aria-describedby` restino verdi
- [x] 6.3 Aggiornare `openspec/design.md`: `WarningCircleIcon` in "Icone in uso" (errori di validazione) e, nel design system, la riga sui colori semantici con gli errori accanto ai campi; verificare rileggendo le due sezioni

## 7. Toast

- [x] 7.1 In `Toaster.tsx` impostare `swipeDirections={['left', 'right', 'bottom']}`; verificare sul telefono che "Movimento salvato" si chiuda con lo swipe a sinistra, a destra e in basso, e che un trascinamento breve lo lasci al suo posto. Se lo swipe non funziona con `unstyled`, fermarsi e tornare sul design

## 8. Verifica d'insieme

- [x] 8.1 Eseguire `npm run lint`, `npm test` e `npm run build` senza errori
- [x] 8.2 Sul telefono (`npm run apk`): elenco con un importo da 1.234,50 € e chevron a 320 px con il carattere al 200%, riquadro di errore nel form con TalkBack che annuncia il messaggio, "Vai al mese corrente" letto con lo stesso testo, freccia toccata subito dopo uno swipe che ha effetto
- [x] 8.3 Misurare con uno strumento il contrasto del riquadro di errore (testo su superficie Errore, almeno 4,5:1) e del bordo rosso del campo su bianco (almeno 3:1)

## Workflow follow-up

- Elencare i file toccati e proporre il messaggio di commit; il commit lo fa l'utente o si fa su sua richiesta.
- `git flow feature finish ux-polish` su richiesta dell'utente.
- Sincronizzare le spec e archiviare il change dopo la revisione.
