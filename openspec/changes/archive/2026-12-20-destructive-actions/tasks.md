# Tasks

## 1. Classi dei pulsanti

- [x] 1.1 Aggiungere `destructiveButtonClass` (pieno, `bg-error text-white`) e `destructiveOutlineButtonClass` (`border border-error text-error`, `inline-flex items-center gap-2`) in `src/components/styles.ts`, partendo da `buttonClass`; verificare con `npx tsc -b` che compili
- [x] 1.2 Aggiungere in `src/components/styles.ts` lo stato disattivato: per i pulsanti pieni (`primaryButtonClass`, `destructiveButtonClass`) `disabled:bg-text/12 disabled:text-text/38`, per quelli con bordo (`secondaryButtonClass`, `destructiveOutlineButtonClass`) `disabled:border-text/12 disabled:text-text/38`; verificare con un test in `ConfirmDialog.test.tsx` che dopo il tocco la conferma è `disabled` e ha `disabled:bg-text/12`, e con un test in `TransactionForm.test.tsx` che "Salva" durante il salvataggio è `disabled`

## 2. Conferma del `ConfirmDialog`

- [x] 2.1 Usare `destructiveButtonClass` per il pulsante di conferma in `src/components/ConfirmDialog.tsx` e scrivere nel commento del componente che la conferma è sempre distruttiva; verificare con un test in `ConfirmDialog.test.tsx` che il pulsante di conferma ha `bg-error` e `text-white` e che il focus resta su "Annulla"
- [x] 2.2 Verificare con i test esistenti di `BackupScreen.test.tsx` che "Ripristina" funziona come prima (`npm test -- src/features/backup`)

## 3. Pulsante "Elimina" del form

- [x] 3.1 In `src/features/transactions/TransactionForm.tsx` usare `destructiveOutlineButtonClass` (con `ml-auto`) per "Elimina" e mettere `TrashIcon` prima dell'etichetta; verificare con un test in `TransactionForm.test.tsx` che il pulsante ha nome accessibile "Elimina", classi `border-error` e `text-error`, nessun `bg-error`, e contiene un'icona `aria-hidden`
- [x] 3.2 Verificare con il controllo axe dei test del form che non ci sono violazioni (`npm test -- src/features/transactions`)

## 4. Documentazione

- [x] 4.1 In `openspec/design.md`, sezione palette: aggiungere le azioni distruttive come terzo uso del rosso Errore (pulsante con bordo nel form, pulsante pieno nella conferma), con i contrasti 8,31:1; verificare rileggendo che la frase "Il rosso Errore ha un secondo uso" sia aggiornata
- [x] 4.2 In `openspec/design.md`, sezione "Icone": aggiungere `TrashIcon` (pulsante "Elimina" del form) all'elenco delle icone in uso
- [x] 4.3 In `openspec/design.md` descrivere lo stato disattivato dei pulsanti (valori Material 3 con `--color-text` al 12% e al 38%, esenzione WCAG per i componenti inattivi), accanto alle regole sui pulsanti; verificare rileggendo che compaiano i quattro tipi di pulsante

## 5. Verifica finale

- [x] 5.1 Eseguire `npm run lint`, `npm run build` e `npm test`: tutti passano
- [x] 5.2 Provare sul telefono: "Elimina" rosso con il cestino nel form, conferma rossa per "Elimina" e "Ripristina", conferma e "Salva" grigi mentre l'azione è in corso, TalkBack legge "Elimina" senza annunciare l'icona, carattere ingrandito senza sovrapposizioni

## Workflow follow-up

- Archiviare il change e segnare `destructive-actions` come "Fatto" in `openspec/roadmap.md`.
