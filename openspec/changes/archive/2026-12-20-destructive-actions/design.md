# Design

## Context

I pulsanti usano le classi condivise di `src/components/styles.ts`: `primaryButtonClass` (pieno `bg-primary`, testo bianco) e `secondaryButtonClass` (bordo `border-border`). Il token `--color-error` (`#991B1B`) esiste già in `src/index.css`, quindi Tailwind genera `bg-error`, `border-error` e `text-error`.

`ConfirmDialog` (`src/components/ConfirmDialog.tsx`) usa `primaryButtonClass` per la conferma e `secondaryButtonClass` per "Annulla". Lo usano `TransactionForm` ("Elimina") e `BackupScreen` ("Ripristina"). Il pulsante "Elimina" del form usa `secondaryButtonClass` con `ml-auto`.

Le icone prendono peso, dimensione, colore (`currentColor`) e `aria-hidden` da `IconProvider`.

## Goals / Non-Goals

**Goals:**
- Aspetto delle azioni distruttive in un punto solo, riusabile da `reset-data`.
- Uno stato disattivato riconoscibile per tutti i pulsanti, non solo per quelli distruttivi.

**Non-Goals:**
- Un parametro di `ConfirmDialog` per conferme non distruttive: oggi non ce ne sono. Si aggiunge quando servirà.
- Cambiare il colore dell'anello del focus, che resta `outline-primary` per tutti i pulsanti.

## Decisions

**Due classi condivise in `styles.ts`.** `destructiveButtonClass` (pieno: `bg-error text-white`) e `destructiveOutlineButtonClass` (con bordo: `border border-error text-error`, più `inline-flex items-center gap-2` per l'icona). Tutte e due partono dalla `buttonClass` comune, quindi tengono `min-h-11`, padding e raggio. In alternativa si potevano scrivere le classi in linea nei due componenti: la classe condivisa evita che `reset-data` le copi e le faccia divergere.

**Contrasti.** `#991B1B` su bianco e bianco su `#991B1B` danno 8,31:1: superano 4.5:1 per il testo (WCAG 1.4.3) e 3:1 per il bordo del componente (1.4.11). L'icona prende `currentColor`, quindi è rossa come il testo.

**`TrashIcon` prima dell'etichetta.** Viene da Phosphor come le altre icone. È decorativa (`aria-hidden` da `IconProvider`): il nome accessibile resta il testo "Elimina", come richiede WCAG 2.5.3.

**Stato disattivato per tutti i pulsanti.** Oggi nessun pulsante cambia aspetto quando è `disabled`: "Salva" del form e delle preferenze durante il salvataggio, la conferma del `ConfirmDialog` dopo il tocco. Con la conferma rossa il problema si vede di più, perché un pulsante rosso sembra ancora pronto all'azione. Lo stile disattivato segue Material 3, che il design system già usa per i componenti, con il colore del testo (`--color-text`) al posto di *on-surface*:

- pulsanti pieni (`primaryButtonClass`, `destructiveButtonClass`): sfondo `text` al 12%, testo e icona `text` al 38%;
- pulsanti con bordo (`secondaryButtonClass`, `destructiveOutlineButtonClass`): bordo `text` al 12%, testo e icona `text` al 38%, sfondo invariato.

Il grigio toglie anche il rosso: un'azione che non si può eseguire non segnala più un pericolo. Le varianti `disabled:` stanno in due costanti di `styles.ts`, una per i pulsanti pieni e una per quelli con bordo, aggiunte alle quattro classi. In alternativa c'era `disabled:opacity-50`, più semplice: scartato perché lascia il rosso visibile e, su sfondi diversi dal bianco, dà colori non previsti dalla palette.

Contrasto: WCAG 1.4.3 e 1.4.11 escludono i componenti inattivi, quindi il testo al 38% (circa 2:1 su bianco) è ammesso. Lo stato si capisce anche senza colore: TalkBack annuncia "disattivato" grazie all'attributo `disabled` nativo.

## Risks / Trade-offs

- [Il rosso nel form attira lo sguardo più di "Salva"] → "Elimina" resta con il solo bordo e sta a destra (`ml-auto`), lontano da "Salva"; il pieno resta al primario.
- [Il testo al 38% è poco leggibile] → è voluto e ammesso da WCAG per i componenti inattivi; lo stato dura il tempo del salvataggio o della conferma, e TalkBack lo annuncia.
- [Una conferma futura non distruttiva risulterebbe rossa] → si aggiunge allora un parametro a `ConfirmDialog`; scritto nei Non-Goals e nella documentazione del componente.
