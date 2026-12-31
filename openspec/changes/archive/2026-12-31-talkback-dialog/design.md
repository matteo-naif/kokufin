# Design

## Context

Il `dialog` prende il nome da `aria-labelledby` e contiene un `h2` con lo stesso testo. Prove già fatte sul telefono, descritte in `openspec/roadmap.md`: `autofocus` prima di `showModal()` (tenuta), `aria-hidden` sull'`h2` con `aria-labelledby` (scartata: in "Vai al mese" legge quattro volte "2026, Annulla"), `aria-label` più `aria-hidden` (scartata: non cambia nulla).

Va per ultimo perché i dialog cambiano in `month-picker-bars` e `reset-data`.

## Goals / Non-Goals

**Goals:** una lettura del titolo, una del testo, una dell'elemento a fuoco.

**Non-Goals:** cambiare l'aspetto dei dialog. La sostituzione di `<dialog>` con un componente di libreria era esclusa all'inizio: l'utente l'ha riammessa dopo il fallimento delle prime tre prove.

## Decisions

**Una prova alla volta, sul telefono, in quest'ordine:**

1. Focus iniziale sull'`h2` con `tabindex="-1"` al posto di "Annulla", senza `aria-labelledby`: TalkBack legge l'elemento a fuoco. Va contro la regola "focus su Annulla", quindi si adotta solo se il primo passo in avanti porta al testo e non all'azione distruttiva.
2. `h2` tolto dal nome: `aria-label` sul dialog e titolo visibile come `p`.
3. Aggiornamento di Android System WebView, per capire se il difetto è già corretto a monte.

Ogni prova si annota qui con versione di Android, WebView e TalkBack. Ci si ferma alla prima che funziona su tutti i dialog.

4. Dialog di Base UI al posto di `<dialog>`, aggiunto dopo le prime tre.

**Soluzione adottata: `ModalDialog` su Base UI, con ruolo e focus assegnati insieme.** Il riquadro compare senza ruolo; dopo 150 ms riceve `role="dialog"` e il focus iniziale. Il ritardo lascia alla WebView il tempo di comunicare il riquadro ad Android: nelle varianti minime bastavano 50 ms, il resto è margine. `ConfirmDialog` e `MonthPickerDialog` usano lo stesso componente.

## Esito delle prove

Fatte il 2026-12-31 su Moto G84 5G con Android 15, Android System WebView 159.0.8154.107 e TalkBack 17.2.0. Per ogni prova un APK separato, compilato da `develop` (0.7.0 di sviluppo, con i dialog della 0.8.0). Il parlato viene dal log dettagliato di TalkBack. I dialog provati sono cinque: "Vai al mese", "Elimina", "Ripristina", "Esporta e cancella", "Cancella senza backup". Dove c'è un pulsante, il dialog è stato aperto con il comando "attiva" di TalkBack da una tastiera virtuale; "Ripristina" si apre dopo la scelta del file, che è stata simulata.

| Prova | Lettura all'apertura | Esito |
| --- | --- | --- |
| Codice attuale | Due volte tutto il dialog ("Eliminare questo movimento? Elimina, Annulla"), poi l'elemento a fuoco | Difetto riprodotto su tutti e cinque |
| 1. Focus sull'`h2`, senza `aria-labelledby` | Come sopra, poi di nuovo il titolo: tre volte | Scartata |
| 2. `aria-label` sul dialog, titolo come `p` | Come il codice attuale | Scartata |
| 3. Aggiornamento di WebView | Il Play Store non offre una versione più recente | Non eseguibile |
| 4a. `Dialog` di Base UI senza accorgimenti | Una volta in tre dialog, due in "Ripristina", mai in "Vai al mese"; TalkBack si ferma su "Senza etichetta" o "main" | Scartata |
| 4b. `Dialog` di Base UI, con ruolo e focus insieme dopo 150 ms | Una volta il dialog, poi l'elemento a fuoco | **Adottata**, corretta su tutti e cinque |

**Causa.** La WebView annuncia un dialog (`TYPE_WINDOW_STATE_CHANGED`, `PANE_APPEARED`) quando compare un elemento con quel ruolo e di nuovo quando il focus ci entra. TalkBack legge tutto il dialog per ogni annuncio. Lo mostrano le varianti minime provate sul telefono: senza spostare il focus l'annuncio è uno; con il ruolo assegnato dopo la comparsa è uno, all'arrivo del focus; un `div role="dialog"` normale ne dà due come `<dialog>`.

**Perché non `<dialog>`.** Lo stesso accorgimento non basta: `showModal()` sposta subito il focus sul primo pulsante, e TalkBack legge "Elimina" prima di "Annulla".

**Altre verifiche sul telefono:** Indietro chiude solo il dialog e riporta il focus; dopo un'eliminazione il focus va su "Annulla" del toast. Il passo in avanti dopo l'apertura non è stato verificato.

## Risks / Trade-offs

- [Una soluzione su misura per una versione di TalkBack] → si preferisce sempre la soluzione con meno ARIA. L'accorgimento non dipende da TalkBack ma dagli annunci della WebView; se cambiano, il caso peggiore è di nuovo la doppia lettura.
- [Per 150 ms il riquadro non ha ruolo né focus] → la pagina dietro è già nascosta agli screen reader. In quell'intervallo il tasto Indietro non riconosce il dialog e torna alla schermata precedente.
