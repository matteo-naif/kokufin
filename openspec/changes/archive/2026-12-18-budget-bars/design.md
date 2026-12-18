# Design

## Context

Il riepilogo del mese oggi è `MonthWaffle` (`src/features/month/MonthWaffle.tsx`), che disegna ciò che calcolano due funzioni pure in `waffle.ts`: `assignSquares` (caselle e sforamento a cascata) e `zoneTexts` (valori dei testi). `MonthScreen` gli passa `txs`, `pct`, `closed` (da `isMonthClosed`) e `onAddIncome`. I totali del mese vengono da `monthTotals` e gli obiettivi da `idealCents` in `summary.ts`. I colori sono i token `--color-waffle-*` in `src/index.css`, con un blocco `.dark` già pronto per `dark-theme`. Gli screenshot di `MonthWaffle.browser.test.tsx` controllano l'aspetto in Chromium.

Motivo del change e decisioni prese con l'utente: `proposal.md` e `openspec/roadmap.md` ("Note per `budget-bars`"). Comportamento: le delta spec, soprattutto `specs/monthly-overview`.

## Goals / Non-Goals

**Goals:**

- Sostituire il waffle con le barre mantenendo la stessa divisione del codice: calcoli puri e testati a parte, componente che disegna soltanto.
- Riusare `monthTotals`, `idealCents` e `formatCents` senza toccarli.

**Non-Goals:**

- Tema scuro: i token nuovi hanno solo i valori chiari. `dark-theme` aggiungerà i valori scuri.
- Ripartizione per categoria (`CategoryBreakdown`): non cambia.
- `isMonthClosed` e il toast "Mese aggiornato": restano come sono.

## Decisions

### File: `MonthBars.tsx` e `bars.ts` al posto di `MonthWaffle.tsx` e `waffle.ts`

`bars.ts` contiene una sola funzione pura, `barRows({ incomeCents, spentCents, pct })`, che restituisce per ogni bucket i valori in centesimi (importo, obiettivo, stato, Z del testo) e le larghezze in frazione delle entrate (barra, riquadro, `overflow` quando la barra supera le entrate). `MonthBars.tsx` disegna e compone i testi. Test unitari dei calcoli in `bars.test.ts`, dei testi e dell'accessibilità in `MonthBars.test.tsx`, screenshot in `MonthBars.browser.test.tsx`.

Alternativa scartata: tenere i nomi `MonthWaffle`/`waffle.ts`. I nomi mentirebbero sul contenuto. Il waffle si toglie tutto: `assignSquares`, `EPS`, `zoneTexts`, i test e gli screenshot.

Lo stato di ogni bucket è un'unione chiusa, così il componente non ripete confronti:

- Necessità e Desideri: `left` (con `leftCents`) o `over` (con `overCents`).
- Risparmio: `above` (con `aboveCents`), `reached`, `below` (con `missingCents`; la barra è rossa se il risparmio è positivo, altrimenti il riquadro ha il bordo rosso).

Le regole di calcolo sono quelle delle spec: `leftCents = max(0, min(obiettivo − speso, entrate − spese))`; risparmio = entrate − spese; Z dell'avviso Entrate = spese − entrate, lo stesso numero del risparmio negativo.

### Mese senza entrate nel componente, non in `bars.ts`

Con entrate a zero non c'è scala né obiettivo: `MonthBars` mostra il ramo dedicato (importi spesi, "Non calcolabile", "Aggiungi entrata") senza chiamare `barRows`, come oggi fa `MonthWaffle`. `barRows` richiede entrate maggiori di zero.

### `closed` esce dalle props

I testi non dipendono più dal mese chiuso. `MonthScreen` non calcola più `closed` per il riepilogo; l'import di `isMonthClosed` in `MonthScreen` si toglie se resta inutilizzato. `isMonthClosed` resta in `src/lib/dates.ts` per il toast.

### Disegno di una barra

Un contenitore largo il 100% (= entrate), alto `0.75rem`, `position: relative`. Dentro, nell'ordine:

1. La barra, a sinistra, larga `min(valore / entrate, 1) × 100%`.
2. Il riquadro, a sinistra, largo `obiettivo / entrate × 100%`, sopra la barra, con il bordo e senza sfondo.

Il riquadro sta sopra la barra perché il suo bordo sostituisce la tacca: deve restare visibile dove la barra lo attraversa.

Larghezze in percentuale come stile inline, perché dipendono dai dati. Transizione `width` di 300 ms su barra e riquadro, `motion-reduce:transition-none`, come oggi i segmenti del waffle.

Alternativa scartata: barra dentro il riquadro con `overflow: visible`. Più fragile da allineare quando il riquadro ha larghezza zero (obiettivo allo 0%).

### Bordo del riquadro: `#857768` con un filo bianco

Deciso con l'utente: bordo `#857768`, il colore dei bordi dei componenti, e non il nero del mockup. Misura: `#857768` su bianco 4,34:1, ma sulla barra `#B07C52` solo 1,21:1. Dove il Risparmio supera l'obiettivo, il bordo sparirebbe sulla barra. Per questo il riquadro ha anche un filo bianco di 1 px all'esterno del bordo (`box-shadow: 0 0 0 1px` bianco): bianco su `#B07C52` 3,59:1, bianco su `#991B1B` 8,31:1. Sullo sfondo bianco il filo non si vede e non cambia l'aspetto. Il testo ("+Z sull'obiettivo") porta comunque l'informazione.

Alternativa scartata: bordo `#1F1A16`. 4,81:1 sul marrone, ma 2,08:1 sul rosso, e aggiunge un nero che il design system non usa per i bordi.

### Righe rosse e sfumatura

- Righe diagonali a 45° con `repeating-linear-gradient`, rosso Errore `#991B1B` e `#FEF2F2` (tinta 50 dell'Errore, 7,60:1 tra loro). Le righe rosse sono più larghe di quelle chiare, così la barra resta piena al colpo d'occhio e supera 3:1 sul bianco (8,31:1).
- Barra oltre le entrate: `mask-image: linear-gradient(to right, black calc(100% - 1.5rem), transparent)`. La maschera agisce anche sulle righe. Solo quando valore > entrate, non quando è uguale.
- Risparmio sotto l'obiettivo e ≤ 0: nessuna barra, bordo del riquadro rosso `#991B1B` continuo. A zero il risparmio è sotto un obiettivo positivo, quindi vale lo stesso stato. Con obiettivo allo 0% e risparmio a zero il testo è "Obiettivo raggiunto" e il bordo resta `#857768`.

### Token

In `src/index.css` i token `--color-waffle-*` diventano:

- `--color-bar-fill: #b07c52`
- `--color-bar-box: var(--color-border)` (`#857768`)
- `--color-bar-negative: var(--color-error)` (`#991B1B`)
- `--color-bar-stripe: var(--color-error-surface)` (`#FEF2F2`)
- `--color-bar-gap: var(--color-bg)` per il filo attorno al riquadro

Il blocco `.dark` del waffle si toglie: nel tema scuro i token puntano già a variabili che `dark-theme` ridefinirà, e lì si decideranno i valori.

### Accessibilità

Come nel waffle: ogni riga di bucket è un `li` con una frase `sr-only` e la parte visibile `aria-hidden="true"`. La riga delle Entrate resta testo normale, letto così com'è, con l'avviso. La lista ha `aria-label` "Bucket del mese". `WarningIcon` resta decorativa (lo fa `IconProvider`).

### Screenshot

Un caso per mockup (i sei di `openspec/mockups/budget-bars/`), più: barra uguale alle entrate (senza sfumatura), obiettivo allo 0%, 320 px di larghezza, carattere al 200%, scala di grigi (`filter: grayscale(1)`). Gli screenshot del waffle si cancellano con il test.

## Risks / Trade-offs

- [A inizio mese il Risparmio dice "+800,00 € sull'obiettivo" anche se il mese non è finito] → rischio accettato con l'utente; "Restano" di Necessità e Desideri dice quanto si può ancora spendere.
- [Il filo bianco attorno al riquadro potrebbe sembrare un buco nella barra] → si controlla negli screenshot e sul telefono; se disturba, si riduce a 1 px solo sul lato destro.
- [`mask-image` su WebView vecchie] → Chrome lo supporta senza prefisso dalla 120; l'APK gira sulla WebView aggiornata di Android. Se manca, la barra arriva a filo senza sfumatura e il testo dice comunque lo sforamento.
- [Il riquadro di larghezza zero (obiettivo 0%) mostra solo un bordo di 2 px] → accettato: il testo dice lo stato.

## Migration Plan

Nessun dato cambia. Il change sostituisce componente, funzioni, token e test in un solo branch (`feature/budget-bars`). Rollback: si torna alla release precedente.
