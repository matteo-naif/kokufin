# Tasks

## 1. Avvio

- [x] 1.1 Verificare con `git branch --show-current` di essere su `feature/go-to-month` (già aperto con `git flow feature start go-to-month`)

## 2. Dialog "Vai al mese"

- [x] 2.1 Scrivere `src/features/month/MonthPickerDialog.test.tsx` con gli scenari del dialog: apertura con anno e mese evidenziato (`aria-current`), nomi dei mesi ("Marzo 2025") e delle frecce ("Mostra il 2025"), cambio anno senza `onSelect`, nessun mese evidenziato in un altro anno, scelta che chiama `onSelect('2025-06')` e chiude, "Annulla" ed Esc che chiudono senza `onSelect`, riapertura sull'anno del mese mostrato, focus iniziale sul mese evidenziato e ritorno del focus su `returnFocusRef`, controllo axe. Verificare che falliscano (il componente non esiste)
- [x] 2.2 Creare `MonthPickerDialog.tsx` come da design (struttura di `ConfirmDialog`, griglia `grid-cols-3`, testo breve da `Intl` senza punto finale, nome accessibile da `monthLabel`); verificare con `npm test` che i test 2.1 passino

## 3. Titolo della schermata del mese

- [x] 3.1 In `MonthScreen.test.tsx` aggiungere i test: il titolo è un pulsante con nome "Novembre 2026, scegli il mese" e `aria-haspopup="dialog"`; tocco sul titolo, freccia dell'anno precedente e "giu" portano a "Giugno 2025"; chiusura con "Annulla" lascia il mese; trascinamento `touch` orizzontale sul dialog aperto non cambia mese; `aria-live` sta sullo `span` del nome del mese. Aggiornare i test che cercano l'heading per nome ("Ottobre 2026" ecc.) e l'ordine del focus (riga 106: il titolo entra nell'ordine prima di "Apri le impostazioni"). Verificare che i nuovi test falliscano
- [x] 3.2 In `MonthScreen.tsx`: `h1` con `button` (nome del mese in `span` con `aria-live`, `CaretDownIcon`, `aria-label`, `aria-haspopup`), `MonthPickerDialog` reso fuori da `<main>` in un fragment, con `returnFocusRef` sul pulsante del titolo e `onSelect` che chiama `onMonthChange`; verificare con `npm test`

## 4. Tasto Indietro

- [x] 4.1 Spostare la logica del listener in una funzione esportata e testabile (per esempio `handleBackButton(canGoBack)` in `src/lib/backButton.ts`), usata da `main.tsx`; scrivere i test: con un `dialog` aperto lo chiude e non chiama `history.back` né `exitApp`; senza dialog e con cronologia chiama `history.back`; senza cronologia chiama `exitApp`. Verificare che il primo test fallisca prima della modifica e che tutti passino dopo
- [x] 4.2 Aggiornare il commento in `main.tsx` e la sezione "Tasto Indietro" di `openspec/design.md` con la regola sul dialog aperto; verificare rileggendo

## 5. Documentazione

- [x] 5.1 `openspec/design.md`, "Icone in uso": aggiungere `CaretDownIcon` (titolo del mese che apre "Vai al mese"); verificare rileggendo la sezione
- [x] 5.2 `README.md`, riga del riepilogo del mese: "Si cambia mese con le frecce, con uno swipe orizzontale o toccando il titolo per scegliere un mese qualsiasi."; aggiungere `MonthPickerDialog` alla struttura se il README elenca i file; verificare con `grep -n "titolo" README.md`

## 6. Correzioni dopo la prima prova sul telefono

- [x] 6.0a Dialog: `autofocus` prima di `showModal()` al posto di `focus()`; anno annunciato da una regione live `sr-only` riempita solo dalle frecce; test che conta gli spostamenti del focus e controlla la regione live vuota all'apertura, verificato che fallisca con il codice vecchio
- [x] 6.0b Intestazione: frecce ai lati del titolo, "Vai al mese corrente" sotto, tutti nel `nav "Mese"`, ingranaggio dopo; aggiornati i test sull'ordine del focus e aggiunto il test sul gruppo del mese
- [x] 6.0c `ConfirmDialog`: `autofocus` su "Annulla"; nuovo `ConfirmDialog.test.tsx` (un solo focus, su "Annulla"), verificato che fallisca con il codice vecchio; stub di `showModal` fedeli al browser nei test di form e backup

- [x] 6.0d Via le frecce del mese: intestazione con titolo e "Vai al mese corrente" nel `nav`, focus sul titolo quando "Vai al mese corrente" sparisce; test riscritti con il dialog (helper `pick` in `MonthScreen.test.tsx`, `goToOctober` in `App.test.tsx`), tolto il test della freccia durante lo swipe, aggiunto il test "nessuna freccia"; aggiornati commenti di `useMonthSwipe`, icone in `openspec/design.md`, `README.md`, delta di `monthly-overview` e `accessibility`

- [x] 6.0e Tornano le frecce del mese, come prima del change: sotto il titolo con "Vai al mese corrente", nel `nav "Mese"` prima dell'ingranaggio; focus sulla freccia del mese precedente quando "Vai al mese corrente" sparisce; ripristinati i test delle frecce (nomi, cambio mese, freccia durante lo swipe) e aggiornati ordine del focus e gruppo del mese; tolto il test "nessuna freccia"; ripristinati commenti di `useMonthSwipe`, scenario della freccia durante lo swipe, icone in `openspec/design.md`, `README.md`, delta di `monthly-overview` e `accessibility`, proposal e design. La doppia lettura del titolo dei dialog con TalkBack resta aperta: si affronta in un change a parte (`talkback-dialog`)
- [x] 6.0f "Vai al mese corrente" diventa "Mese corrente", per stare sulla stessa riga delle frecce; aggiornati test, commenti, delta di `monthly-overview`, proposal e design

## 7. Verifica d'insieme

- [x] 7.1 Eseguire `npm run lint`, `npm test` e `npm run build` senza errori
- [ ] 7.2 Sul telefono (`npm run apk`): apertura dal titolo, cambio anno, scelta di un mese; tasto Indietro con il dialog aperto (si chiude, l'app resta aperta) e con la conferma di eliminazione nel form (si chiude solo la conferma); griglia leggibile a 320 px con il carattere al 200%; nomi brevi dei mesi corretti; TalkBack legge "Novembre 2026, scegli il mese" e annuncia l'anno del dialog solo quando cambia; ordine di lettura dell'intestazione: titolo, frecce, "Mese corrente", impostazioni; "Mese corrente" sulla stessa riga delle frecce; conferma di eliminazione con il focus su "Annulla" (la doppia lettura del titolo dei dialog si verifica nel change `talkback-dialog`)
- [x] 7.3 Misurare con uno strumento il contrasto del mese evidenziato (testo bianco su `#5C3A21`) e dei bordi dei mesi su bianco (almeno 3:1)

## Workflow follow-up

- Elencare i file toccati e proporre il messaggio di commit; il commit lo fa l'utente o si fa su sua richiesta.
- `git flow feature finish go-to-month` su richiesta dell'utente.
- Sincronizzare le spec e archiviare il change dopo la revisione.
