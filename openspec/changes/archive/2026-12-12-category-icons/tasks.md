# Tasks

## 1. Avvio

- [x] 1.1 Aprire il branch con `git flow feature start category-icons` da `develop`; verificare con `git branch --show-current` che sia `feature/category-icons`

## 2. Prototipo del select con Base UI

- [x] 2.1 Installare `@base-ui/react` e sostituire nel form, solo per la prova, il `<select>` delle categorie con un select Base UI: due gruppi per bucket, icona e nome nelle voci e nel campo chiuso, voci alte almeno 44 px. Nessun test e nessuna validazione. Verificare con `npm run dev` che si apra e che la scelta compaia nel campo
- [x] 2.2 Far chiudere la lista aperta al tasto Indietro di Android in `handleBackButton` (Escape all'elemento con il focus), quanto basta per il criterio 3; verificare a mano nel browser che Esc chiuda la lista
- [x] 2.3 Generare l'APK con `npm run apk` e provare sul telefono i cinque criteri del design (lettura del campo chiuso con TalkBack, gruppi e voci annunciati, Indietro che chiude la lista, carattere al massimo, voci da 44 px)
- [x] 2.4 Scrivere l'esito nel design, sotto "Prototipo", con data e criteri non superati; scegliere la strada A o B con l'utente. Togliere il codice del prototipo (`git restore` dei file toccati; con la strada B anche `npm uninstall @base-ui/react`); verificare con `git status` che restino solo i file del change

## 3. Icone nella config

- [x] 3.1 In `src/config/categories.test.ts` aggiungere i test: ogni categoria di spesa ed entrata ha un'icona; le icone sono tutte diverse; `CATEGORY_ICON` ha una voce per ogni `id`. Verificare con `npm test` che falliscano
- [x] 3.2 In `src/config/categories.ts` aggiungere `icon: Icon` a `Category`, le 16 icone della tabella di design e `CATEGORY_ICON` accanto a `CATEGORY_NAME`; verificare con `npm test` che i test 3.1 passino

## 4. Elenco movimenti

- [x] 4.1 In `MonthScreen.test.tsx` aggiungere il test "Icona della categoria": con una spesa "Ristoranti" e un'entrata "Stipendio" ogni riga ha un `svg` prima del nome della categoria, diverso tra le due righe, con `aria-hidden`; il nome accessibile della riga resta quello di oggi. Verificare che fallisca
- [x] 4.2 In `MonthScreen.tsx` rendere `CATEGORY_ICON.get(t.categoryId)` come primo figlio del `button` della riga, con `shrink-0`; verificare con `npm test`

## 5. Vista Categorie

- [x] 5.1 In `CategoryBreakdown.test.tsx` aggiungere il test: ogni riga ha l'icona della categoria prima del nome, con `aria-hidden`, e il testo letto della riga resta nome e importo. Verificare che fallisca
- [x] 5.2 In `CategoryBreakdown.tsx` mettere l'icona nello `span` del nome (`inline-flex items-center gap-2`), lasciando la barra com'è; verificare con `npm test` che passino anche i test esistenti (barre, colore, controllo axe)

## 6. Form del movimento

Si esegue solo il gruppo della strada scelta al task 2.4 e si segna l'altro come non applicabile nel design.

### Strada A: Base UI

- [x] 6.A1 In `src/lib/backButton.test.ts` aggiungere il test: con la lista del select aperta Indietro la chiude e non chiama `history.back` né `exitApp`, e il `<dialog>` resta gestito come oggi. Verificare che fallisca, poi estendere `handleBackButton` come da design e verificare con `npm test`
- [x] 6.A2 Riscrivere in `TransactionForm.test.tsx` i test della categoria per il nuovo select: nome "Categoria" e testo "Scegli una categoria"; due gruppi "Spese essenziali" e "Spese di piacere" con le voci; con "Entrata" solo le categorie delle entrate; scelta di "Ristoranti" con l'icona nel campo e nella voce; errore "Scegli una categoria." con `aria-invalid` e focus sul campo; cambio di tipo che azzera la scelta; modifica di un movimento "Stipendio" con la categoria già scelta; controllo axe. Verificare che falliscano
- [x] 6.A3 Creare `src/features/transactions/CategorySelect.tsx` e usarlo nel form con `Controller`, come da design; verificare con `npm test` che passino i test 6.A2 e tutti gli altri del form
- [x] 6.A4 Aggiornare il delta `specs/transactions/spec.md`: lo scenario "Scelta della categoria" descrive il menu del design system con gruppi e icone nelle voci, al posto del menu nativo; verificare con `openspec validate category-icons`

### Strada B: select nativo

- (non applicato, strada A) 6.B1 In `TransactionForm.test.tsx` aggiungere i test: con "Scegli una categoria" il campo non ha icona; scegliendo "Ristoranti" compare l'icona dentro il campo, e cambiando categoria cambia; aprendo in modifica un movimento "Stipendio" l'icona c'è già; il select ha ancora nome "Categoria". Verificare che falliscano
- (non applicato, strada A) 6.B2 In `TransactionForm.tsx` avvolgere il `<select>` in un `div relative` con l'icona della categoria scelta (posizione assoluta a sinistra, `pointer-events-none`) e `pl-10` sul select solo quando c'è l'icona; verificare con `npm test` e controllare a vista con `npm run dev` che il testo non finisca sotto l'icona

## 7. Documentazione

- [x] 7.1 `openspec/design.md`: in "Categorie" dire che ogni categoria ha un'icona fissa nella config; in "Icone" aggiungere le icone delle categorie; in "Regole per i grafici", regola 3, aggiungere l'icona prima del nome della categoria. Con la strada A anche: riga di Base UI in "Stack", nuovo select in "Categorie" con il motivo e l'esito della prova, lista aperta in "Tasto Indietro". Verificare rileggendo le sezioni
- [x] 7.2 `README.md`: nelle funzioni, dire che ogni categoria ha la sua icona nell'elenco, nella vista Categorie e nel form; con la strada A aggiungere Base UI se il README elenca le dipendenze; verificare con `grep -n "icona" README.md`

## 8. Verifica d'insieme

- [x] 8.1 Eseguire `npm run lint`, `npm test` e `npm run build` senza errori
- [x] 8.2 Provare sul telefono con `npm run apk`: icone leggibili nelle tre viste, con il carattere ingrandito; TalkBack legge le righe senza nominare le icone. Con la strada A ripetere i cinque criteri del prototipo sulla versione definitiva

## Workflow follow-up

- A fine lavoro elencare i file toccati e proporre il messaggio di commit; commit, `git flow feature finish category-icons` e archiviazione solo su richiesta.
- Dopo l'archiviazione segnare `category-icons` come "Fatto" in `openspec/roadmap.md`.
- In `talkback-dialog` valutare il dialog di Base UI, con un prototipo sul telefono come per il select.
