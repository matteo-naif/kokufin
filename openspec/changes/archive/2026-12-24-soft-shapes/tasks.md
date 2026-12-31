# Tasks

## 1. Token

- [x] 1.1 Aggiungere in `src/index.css` i raggi e i colori del design; verificare con `npm run build` che le classi `rounded-field`, `rounded-dialog`, `rounded-fab` e `text-on-fill` esistano nel CSS generato
- [x] 1.2 Sostituire `text-white` con `text-on-fill` in tutto `src/`; verificare con `grep -rn "text-white" src` che non resti nulla e aggiornare i test che cercano la classe

## 2. Forme

- [x] 2.1 In `src/components/styles.ts` mettere `rounded-full` nella classe comune dei pulsanti e `rounded-field` in `inputClass`; verificare con un test che le quattro classi dei pulsanti contengano `rounded-full`
- [x] 2.2 Aggiornare i raggi di `ConfirmDialog`, `MonthPickerDialog` (`rounded-dialog`, `bg-dialog`, velo `scrim`), `CategorySelect`, `DatePicker`, `ErrorMessage`, `Toaster` (`rounded-field`), `ScreenHeader` e pulsanti con sola icona (`rounded-full`), segmented button (`first:rounded-l-full last:rounded-r-full`); verificare con `grep -rnE "\brounded( |\"|\`|$)" src` che non resti nessun `rounded` senza ruolo
- [x] 2.3 Eseguire i test esistenti senza cambiarne i comportamenti (`npm test`), compresi i controlli axe

## 3. Documentazione

- [x] 3.1 In `openspec/design.md` sostituire la voce sul raggio unico con i raggi per ruolo e il motivo del cambio; aggiungere i token nuovi con i contrasti

## 4. Verifica finale

- [x] 4.1 `npm run lint`, `npm run build`, `npm test` e `npx openspec validate soft-shapes --strict` passano; rigenerare gli screenshot di riferimento e controllarli con l'utente
- [x] 4.2 Confrontare a vista dialog, form e pulsanti con `openspec/mockups/0.8.0/`; provare con il carattere al 200% e a 320 px

## Workflow follow-up

- Branch `feature/soft-shapes` con `git flow feature start soft-shapes`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish soft-shapes` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
