# Design

## Context

Otto interventi piccoli, motivati in `proposal.md`. Il design serve per tre punti non ovvi: il formato delle migliaia (il comportamento di `Intl` in italiano), la causa del bug delle frecce e dove vive lo stile degli errori, che oggi è ripetuto in tre schermate.

Stato attuale rilevante:

- `formatCents` (`src/lib/money.ts`) usa `Intl.NumberFormat('it-IT', …, useGrouping: false)`.
- `parseAmount` accetta già `.` e `,` come separatore decimale (`/^(\d+)(?:[.,](\d{1,2}))?$/`).
- Gli errori di validazione sono `<p role="alert" className="text-text">`: in `Field` (form movimento, Preferenze), nel totale delle Preferenze (`pct-error`) e nel ripristino del backup (`backup-error`).
- I toast usano sonner con `unstyled: true` e `position="bottom-center"`. sonner ha già lo swipe per chiudere, ma per `bottom-center` la direzione di default è solo verso il basso, che l'utente non scopre.

## Goals / Non-Goals

**Goals:**

- Ogni intervento verificato da un test o da un controllo manuale descritto (regola 4 di `openspec/design.md`).
- Per il bug delle frecce, prima un test che lo riproduce, poi la correzione.

**Non-Goals:**

- Spostare i toast in alto o cambiarne la durata: si risolve con lo swipe, come richiesto.
- Rinominare il campo `note` nel modello o nel backup: deciso di cambiare solo l'etichetta.
- Separatore delle migliaia nel campo importo mentre si scrive: chi digita "1.234" otterrebbe "1,234", cioè 1,23 €. Il campo accetta solo cifre e un separatore decimale, come oggi.

## Decisions

### Migliaia: `useGrouping: 'always'`

In `it-IT` il valore di default di `useGrouping` (`'auto'`) applica `minimumGroupingDigits = 2`: `1234,50 €` non si raggruppa, `12.345,00 €` sì. Verificato con Node: `'auto'` dà `1234,50 €`, `'always'` dà `1.234,50 €`. Si usa `'always'`, che fa parte di ES2023 (`lib` del progetto) ed è supportato dalla WebView Android (Chrome 106+), aggiornata dal Play Store.

La modifica è in `formatCents`, quindi vale per tutti gli importi dell'app e non solo per l'elenco: lo stesso numero scritto in due formati diversi in due punti della schermata sarebbe incoerente. `centsToInput` (valore del campo importo) resta senza separatore, vedi Non-Goals.

Alternativa scartata: formattazione a mano con una regex. Più codice, nessun vantaggio.

### Campo importo: sostituzione del punto mentre si scrive

Nel `register('amount', …)` un `onChange` sostituisce `.` con `,` nel valore (`setValue`). L'utente vede subito il formato finale. Alcune tastiere Android con `inputMode="decimal"` mostrano solo il punto: per questo il punto resta accettato.

Alternativa scartata: normalizzare al `blur`. Il valore cambierebbe dopo, quando l'utente guarda già un altro campo.

### Bug delle frecce: closure vecchia nel timer dello swipe

`swipe(step)` in `useMonthSwipe` chiama `onSwipe(step)` dopo `SWIPE_DURATION` (200 ms) con un `setTimeout`. `onSwipe` è quello del render in cui è partito lo swipe, e calcola `shiftMonth(month, step)` con il `month` di allora. Se in quei 200 ms l'utente tocca una freccia, la freccia cambia il mese, poi il timer riscrive il mese partendo dal valore vecchio e annulla la freccia. Le frecce non controllano `busy`, quindi il tocco arriva sempre, ma il suo effetto si perde. "A volte" corrisponde alla finestra di 200 ms.

Correzione: `useMonthSwipe` tiene l'ultimo `onSwipe` in un ref aggiornato a ogni render e il timer chiama il ref. Lo swipe si applica al mese corrente in quel momento, quindi freccia e swipe si sommano (scenario "Freccia durante lo scorrimento dello swipe").

Alternative scartate:

- Disattivare le frecce durante l'animazione: il tocco andrebbe perso, cioè lo stesso sintomo del bug.
- Annullare lo swipe quando si tocca una freccia: l'animazione è già partita e il contenuto è fuori schermo, e bisognerebbe riportarlo indietro.

Il test lo riproduce con timer finti: swipe simulato con eventi pointer `touch`, click sulla freccia prima di 200 ms, avanzamento dei timer, controllo del mese finale. Se il test non riproduce il bug, l'ipotesi è sbagliata: ci si ferma e si indaga sul telefono prima di correggere.

### Errori: componente `ErrorMessage` in `src/components/`

Un componente generico `ErrorMessage({ id, children })` mostra `<p id role="alert">` con `WarningCircleIcon`, `border-error bg-error-surface text-error`, `rounded`, padding e `flex gap-2`, lo stesso schema dei toast di errore. Lo usano `Field`, le Preferenze (`pct-error`) e il backup (`backup-error`). Sta in `src/components/` perché lo usano più feature e non conosce il dominio.

Il bordo rosso del campo si ottiene con `aria-invalid:border-error` in `inputClass`. `Field` imposta già `aria-invalid`, quindi non serve altra logica. Il colore Errore `#991B1B` ha 7,60:1 sulla sua superficie e 8,31:1 su bianco, quindi supera il 3:1 richiesto per i bordi.

`WarningCircleIcon` e non `WarningIcon`: `WarningIcon` è riservata allo sforamento di un bucket, e la stessa icona per due significati li confonderebbe.

### Toast: `swipeDirections`

`<SonnerToaster swipeDirections={['left', 'right', 'bottom']} />`. Si usa lo swipe già presente in sonner, senza codice proprio. Va verificato sul telefono: con `unstyled: true` resta il CSS base di sonner (`touch-action: none`, trasformazioni con `--swipe-amount`), da cui dipende il gesto.

### Chevron e "Vai al mese corrente"

- Chevron: `CaretRightIcon` dopo l'importo, nel `button` della riga. `IconProvider` imposta già `aria-hidden`, quindi il nome accessibile non cambia. È il *trailing icon* delle liste di Material 3, e l'icona è già nel progetto.
- "Vai al mese corrente": diventa il testo visibile e si toglie l'`aria-label`, perché nome visibile e nome accessibile coincidono (WCAG 2.5.3).

## Risks / Trade-offs

- [Lo swipe di sonner non funziona con `unstyled`] → Si controlla per primo, sul telefono. Se non funziona si ferma il lavoro e si torna sul design, invece di scrivere un gesto proprio.
- [Il chevron toglie spazio all'importo su schermi stretti] → L'icona misura 1,25rem. Si controlla a 320 px con il carattere al 200%. L'importo resta `whitespace-nowrap`, e categoria e descrizione hanno già `min-w-0` e vanno a capo.
- [`useGrouping: 'always'` non supportato su una WebView molto vecchia] → Il valore viene ignorato e si torna al comportamento attuale, senza errori. Accettabile per un APK personale.
- [Riquadri di errore più alti spostano il layout del form] → Il messaggio compare solo dopo il tentativo di salvataggio, e il focus va già sul primo campo non valido.
