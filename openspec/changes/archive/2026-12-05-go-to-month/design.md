# Design

## Context

`MonthScreen` mostra il mese nel titolo `h1` (con `aria-live="polite"`), sotto le frecce e "Vai al mese corrente". Lo swipe è gestito da `useMonthSwipe`, i cui handler pointer stanno su `<main>`. L'app ha già un dialog modale, `ConfirmDialog` (`<dialog>` con `showModal`, focus su "Annulla", ritorno del focus su `returnFocusRef`). Il tasto Indietro di Android è gestito in `main.tsx`: con cronologia `history.back()`, senza `exitApp()`. Non sa nulla dei dialog.

## Goals / Non-Goals

**Goals:**
- Scegliere un mese qualsiasi con al massimo tre tocchi (titolo, eventuale anno, mese).
- Dialog accessibile come `ConfirmDialog`: focus dentro, intrappolato, restituito al titolo.
- Indietro di Android chiude qualunque dialog aperto.

**Non-Goals:**
- Segnare nel dialog i mesi che hanno movimenti, o il mese di oggi: "Vai al mese corrente" copre già il ritorno a oggi.
- Limiti sugli anni.
- Un componente generico di selezione delle date.

## Decisions

### Dialog nostro, non `<input type="month">`

L'input nativo ha un aspetto che non si controlla e un comportamento che cambia tra versioni della WebView. Scelto dall'utente: dialog con anno e griglia dei mesi, come il selettore di mese e anno di Material, con palette e forme di Kokufin.

### `MonthPickerDialog` nella feature `month`

Nuovo `src/features/month/MonthPickerDialog.tsx`. Conosce il dominio (mesi, etichette italiane), quindi non è un componente generico di `src/components/`, e lo usa solo `MonthScreen`. Props: `open`, `month` (mese mostrato, `YYYY-MM`), `onSelect(month)`, `onClose()`, `returnFocusRef`. Lo stato interno è solo l'anno visualizzato, reimpostato all'anno di `month` a ogni apertura.

Struttura come `ConfirmDialog`: `<dialog>` con `showModal()` in un effetto su `open`, `aria-labelledby` sul titolo "Vai al mese", chiusura gestita nell'evento `close` (Esc, "Annulla", Indietro, scelta), che chiama `onClose` e riporta il focus su `returnFocusRef`. La scelta chiama `onSelect` e poi chiude. Non si generalizza `ConfirmDialog`: i due dialog condividono poche righe e hanno contenuti diversi.

Contenuto:
- Riga dell'anno: `CaretLeftIcon`, anno in `aria-live="polite"`, `CaretRightIcon`. Nomi delle frecce "Mostra il 2025" / "Mostra il 2027".
- Griglia `grid-cols-3` di 12 `button`. Testo visibile: nome breve da `Intl.DateTimeFormat('it-IT', { month: 'short' })` ("gen", "feb", …). Nome accessibile: `monthLabel` ("Marzo 2025"), che contiene il testo visibile (WCAG 2.5.3). Il mese mostrato ha `aria-current="true"` e lo stile del pulsante primario; gli altri lo stile secondario. Ogni pulsante almeno 44 × 44 px.
- "Annulla" in fondo, `secondaryButtonClass`.
- Focus all'apertura sul mese con `aria-current`, altrimenti sul primo mese.

Se `Intl` con `month: 'short'` restituisce forme diverse da quelle attese (punto finale, maiuscola), si toglie il punto e si lascia la minuscola; si verifica nel test.

### Titolo come pulsante

`<h1>` contiene un `button` con il nome del mese visibile e `CaretDownIcon` dopo. `aria-label` del pulsante: `"{Mese anno}, scegli il mese"`: comincia con il testo visibile (2.5.3) e dice l'azione. `aria-haspopup="dialog"`. Lo stile resta quello del titolo (stessa dimensione e grassetto), con area di tocco di almeno 44 px di altezza.

`aria-live="polite"` passa dall'`h1` a uno `span` interno che contiene solo il nome del mese: l'annuncio dopo il cambio di mese resta "Novembre 2026", senza ripetere ", scegli il mese".

Conseguenza nei test: il nome accessibile dell'`h1` diventa quello del pulsante. I test che cercano l'heading per `name: 'Ottobre 2026'` vanno aggiornati; quelli che leggono `textContent` restano validi.

### Controlli del mese in un solo gruppo

Prima prova sul telefono: TalkBack leggeva titolo, impostazioni, mese precedente, mese successivo. L'ingranaggio spezzava il gruppo del mese. Scelto dall'utente: frecce ai lati del titolo (`‹ Novembre 2026 ▾ ›`), con titolo, frecce e "Vai al mese corrente" tutti nel `nav "Mese"`. L'ingranaggio sta dopo il `nav`, in una colonna a destra: ordine visivo e ordine del DOM coincidono. "Vai al mese corrente" passa sotto le frecce. Con il carattere grande il titolo va a capo dentro il pulsante, e le frecce restano a 44 px. È stata scartata l'alternativa che lasciava la grafica com'era e spostava solo l'ingranaggio in fondo al DOM: il focus sarebbe risalito in alto a destra dopo la seconda riga.

### Via le frecce del mese

Seconda prova sul telefono, decisione dell'utente: con il dialog le frecce del mese non servono più, e toglierle libera spazio. Restano il titolo, che apre il dialog, lo swipe e "Vai al mese corrente". Le conseguenze:
- Il mese accanto costa due tocchi invece di uno. Con TalkBack lo swipe non c'è, perché lo prende il lettore, quindi il dialog è l'unica via.
- La WCAG 2.5.1 resta rispettata: il dialog è l'alternativa allo swipe con tocchi semplici.
- Lo scenario "Freccia durante lo scorrimento dello swipe" sparisce. `useMonthSwipe` tiene il ref dell'ultimo `onSwipe`, che non dà fastidio, e il commento ora parla di un cambio di mese qualsiasi.
- Quando "Vai al mese corrente" sparisce, il focus va sul titolo e non più sulla freccia.

L'intestazione è: titolo (con "Vai al mese corrente" sotto) nel `nav "Mese"`, e l'ingranaggio a destra. Sostituisce la versione con le frecce ai lati del titolo descritta sopra.

### Le frecce tornano sotto il titolo

Terza prova sul telefono, decisione dell'utente: le frecce del mese tornano come prima di questo change, sotto il titolo e accanto a "Vai al mese corrente" (stessi nomi "Vai a ottobre 2026", stesso `flex-wrap`). L'ordine del focus resta quello del gruppo: titolo, frecce, "Vai al mese corrente", poi l'ingranaggio nella colonna a destra. Sostituisce la sezione "Via le frecce del mese":
- Torna lo scenario "Freccia durante lo scorrimento dello swipe", e il commento di `useMonthSwipe` torna a parlare delle frecce.
- Quando "Vai al mese corrente" sparisce, il focus va di nuovo sulla freccia del mese precedente, che gli sta accanto.
- Le frecce restano l'alternativa allo swipe con un solo tocco (WCAG 2.5.1); il dialog serve per i mesi lontani.

### "Mese corrente" senza verbo

Decisione dell'utente: il pulsante "Vai al mese corrente" diventa "Mese corrente". Con il testo lungo andava a capo sotto le frecce; quello corto sta sulla stessa riga. Si perde il verbo nel testo visibile, che prima faceva da parallelo con "Vai a ottobre 2026". Nome visibile e accessibile restano uguali (WCAG 2.5.3). Il `flex-wrap` resta per il carattere grande.

### Un solo spostamento del focus all'apertura

Sempre dalla prova sul telefono: all'apertura TalkBack leggeva più volte "Vai al mese, 2026, Annulla". Le cause erano due. `showModal()` mette il focus sul primo pulsante, poi `focus()` lo spostava sul mese, e TalkBack rilegge il dialog a ogni spostamento. In più l'anno in `aria-live` veniva annunciato appena il dialog compariva. Correzione: prima di `showModal()` si mette l'attributo `autofocus` sul mese da focalizzare, così il browser sposta il focus una volta sola. L'anno visibile non è più una regione live: c'è una regione live `sr-only`, vuota all'apertura, che riceve l'anno solo dalle frecce. `ConfirmDialog` aveva lo stesso schema, con il focus che passava per un attimo su "Elimina": stessa correzione con `autofocus` su "Annulla". Gli stub di `showModal` nei test ora spostano il focus come il browser, così il test che conta gli spostamenti fallisce con il codice vecchio.

### Dialog fuori da `<main>`

Gli eventi React risalgono l'albero dei componenti, non il DOM del top layer: un `<dialog>` dentro `<main>` passerebbe i pointer event agli handler dello swipe, e un trascinamento nel dialog cambierebbe mese dietro. Il dialog si rende accanto a `<main>`, in un fragment.

### Indietro di Android chiude il dialog

In `main.tsx`, prima del resto: se esiste `document.querySelector('dialog[open]')`, lo si chiude con `close()` e ci si ferma. `close()` emette l'evento `close`, quindi ogni dialog fa la sua pulizia come con "Annulla". La regola è unica per tutta l'app e copre anche `ConfirmDialog` nel form e nel backup. Su Android è il comportamento atteso: Indietro chiude prima ciò che sta sopra.

## Risks / Trade-offs

- [Nome dell'`h1` più lungo] → TalkBack legge "Novembre 2026, scegli il mese, intestazione, pulsante". Accettabile: dice cosa fa il controllo. L'annuncio dopo il cambio di mese resta breve grazie allo `span` live.
- [`Intl` e jsdom] → il nome breve dei mesi può differire tra Node e la WebView. Il test controlla l'etichetta prodotta in Node; sul telefono si guarda la griglia a occhio (task di verifica).
- [`querySelector('dialog[open]')` globale] → se un giorno ci fossero due dialog aperti insieme ne chiuderebbe uno solo, il primo nel DOM. Oggi non succede: un dialog alla volta.
