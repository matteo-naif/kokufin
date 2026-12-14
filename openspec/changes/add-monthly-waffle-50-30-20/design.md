# Design

## Context

Il riepilogo del mese è in `src/features/month/MonthScreen.tsx`. Usa `monthTotals` e `idealCents` di `summary.ts` per disegnare le tre barre dei bucket con la tacca e la riga di stato sotto ciascuna. Le percentuali vengono da `getSettings()` (`src/data/db.ts`). Il record salvato ha la precedenza sui valori di `DEFAULT_SETTINGS`. I nomi dei bucket sono in `BUCKETS` (`src/config/categories.ts`) e li leggono form, vista Categorie e Preferenze. I colori sono variabili `@theme` di Tailwind in `src/index.css`. Non esiste un tema scuro. Gli importi si scrivono con `formatCents` (`src/lib/money.ts`) e i mesi con `monthLabel` (`src/lib/dates.ts`). Il router è wouter con `useHashLocation`, il cui `navigate` accetta `{ state }`. I test girano con Vitest 5 su jsdom, che non fa screenshot.

Motivazione e decisioni prese con l'utente: vedi `proposal.md`. Comportamenti: vedi i delta in `specs/`.

## Goals / Non-Goals

**Goals:**
- Una funzione pura, testabile senza React, che dai totali del mese ricava la posizione e il riempimento di ogni casella.
- Una funzione pura separata per i testi di stato, calcolati in centesimi dai dati e mai dalle caselle.
- Il componente disegna soltanto ciò che le due funzioni restituiscono.

**Non-Goals:**
- Il tema scuro dell'app (selettore, preferenza, colori delle altre schermate): resta al change `dark-theme`. Qui si definiscono solo i token scuri del waffle.
- Le spese ricorrenti: l'app non le ha.
- Tocco sulle zone e liste filtrate per zona.
- Cambiare il modello dei dati salvati o il formato del backup.

## Decisions

### Assegnazione delle caselle: `assignSquares` in `src/features/month/waffle.ts`

La usa solo la feature `month`, quindi sta nella sua cartella. Lavora in "unità": 1 unità = 1 casella = entrate ÷ 100.

```ts
type SpendingBucket = 'essentials' | 'pleasure'

interface Segment {
  bucket: SpendingBucket
  amount: number      // frazione della casella, 0 < amount ≤ 1
  invading: boolean   // true se è sforamento fuori dalla zona propria
}

interface Square {
  zone: Bucket        // zona a cui appartiene la casella
  segments: Segment[] // affiancati da sinistra, somma ≤ 1
}

interface WaffleLayout {
  squareValueCents: number         // entrate / 100, non arrotondato
  zones: { bucket: Bucket; start: number; size: number }[]
  squares: Square[]                // sempre 100
  spentUnits: number               // unità messe nella griglia, ≤ 100
  remainingUnits: number           // 100 − spentUnits
  overIncomeUnits: number          // unità oltre il 100°, non limitate
}

function assignSquares(input: {
  incomeCents: number              // > 0: con entrate a zero il componente non chiama la funzione
  spentCents: Record<SpendingBucket, number>
  pct: Record<Bucket, number>      // interi, somma 100
}): WaffleLayout
```

Algoritmo:

1. **Unità.** `u[b] = spentCents[b] * 100 / incomeCents` per ogni bucket di spesa. Niente arrotondamenti.
2. **Zone.** Caselle contigue in ordine essentials, pleasure, savings: `start` è la somma delle percentuali precedenti e `size` la percentuale. Una zona allo 0% ha `size` 0.
3. **Riempimento della zona propria.** Per ogni bucket di spesa si versano `min(u[b], size)` unità a partire da `start`, con `invading: false`.
4. **Versamento.** Una funzione interna `pour(bucket, units, from, to, invading)` scorre le caselle da `from` a `to − 1`. In ogni casella con spazio libero (`1 − somma dei segmenti`) aggiunge un segmento grande quanto il minore tra lo spazio e le unità rimaste. Restituisce le unità che non ha potuto versare. Una casella in parte piena riceve accanto un altro segmento, così la griglia contiene esattamente `min(u.essentials + u.pleasure, 100)` unità e nessuna frazione va persa tra caselle parziali.
5. **Sforamento.** `over[b] = u[b] − min(u[b], size)`. Prima essentials, poi pleasure. Ognuno versa con `invading: true` da `start + size` della sua zona fino a 100, cioè nelle zone successive. Il resto ricomincia da 0 fino a 100. Lì trova spazio solo nelle zone precedenti, perché le successive sono già piene.
6. **Oltre le entrate.** `overIncomeUnits = max(0, u.essentials + u.pleasure − 100)`, calcolato dai totali e non da ciò che è rimasto fuori dal versamento. I due valori coincidono, e un test lo verifica.
7. **Tolleranza.** Somme e confronti usano `EPS = 1e-9`: un segmento sotto `EPS` non si crea e uno spazio sotto `EPS` conta come pieno. Così 333,33 € su 3.000 € non lascia briciole.

Alternative scartate:
- **Caselle intere arrotondate.** Viola la regola "senza arrotondare" e fa sparire le spese minori di mezza casella.
- **Una casella parziale non si condivide.** È più semplice da disegnare, ma con sforamenti e parti frazionarie le unità possono restare senza posto anche con spese sotto le entrate. Si finirebbe in "Oltre le entrate" senza esserci davvero.
- **Indici riga/colonna nell'output.** La griglia per righe dipende dal layout (ogni zona comincia su una riga nuova), quindi la calcola il componente da `zones`.

### Testi di stato: `zoneTexts` in `waffle.ts`

Riceve lo stesso input di `assignSquares` e restituisce per ogni zona i valori che servono ai testi, in centesimi. Calcola sia i valori del mese aperto sia quelli del mese chiuso: quale mostrare lo decide il componente con la prop `closed`.

- Budget: `idealCents(pct, income)`, la funzione che c'è già in `summary.ts`.
- Necessità e Desideri: `over = spent − budget`. Se `over > 0` c'è lo sforamento. Altrimenti `left = max(0, min(budget − spent, income − totalSpent))`.
- Risparmio, mese aperto: `rest = income − totalSpent`, `dent = clamp(totalSpent − budgetE − budgetP, 0, budgetS)`.
- Risparmio, mese chiuso: `saved = rest`. `reached = saved * 100 >= pct.savings * income`, confronto esatto tra interi. `shownPct = Math.trunc(saved * 100 / income)`.

Le frasi italiane le compone il componente con `formatCents`, così i test della funzione restano sui numeri. La frase per lo screen reader di ogni zona (per esempio "Necessità, 1.100,00 € su 1.000,00 €, 100,00 € oltre il 50%") nasce da una funzione del componente, testata insieme a lui.

### Mese chiuso: `isMonthClosed` in `src/lib/dates.ts`

`isMonthClosed(month: string, todayIso = today()): boolean` restituisce `month < monthOf(todayIso)`. È un confronto di stringhe `YYYY-MM`, quindi dal 1° del mese successivo il mese è chiuso. La usano due feature, `month` (waffle) e `transactions` (toast), quindi sta in `lib/`.

Il toast: in `TransactionForm`, dopo il salvataggio, se `isMonthClosed(monthOf(date))` il testo diventa `Movimento salvato. Mese aggiornato: ${monthLabel(month)}`. `monthLabel` restituisce "Novembre 2026" con l'iniziale maiuscola. Nel toast, a metà frase, serve la minuscola, quindi si usa `toLowerCase()` sul nome. Non serve una funzione nuova.

### "Aggiungi entrata": stato della cronologia

`App` usa già `history.state` per `NavState` (`monthDepth`): uno state `{ kind }` scritto a parte lo cancellerebbe. Per questo `NavState` riceve il campo facoltativo `kind`, e `open(path, kind?)` lo aggiunge. `MonthScreen` riceve la prop `onAddIncome`, che `App` collega a `open('/transactions/new', 'income')`. La rotta del nuovo movimento passa `navState()?.kind` a `TransactionForm` come prop `initialKind`, usata solo come valore iniziale di `kind` per un movimento nuovo. Il form non legge la cronologia. L'indirizzo non cambia, quindi la spec `navigation` resta com'è. Con Indietro e poi Avanti il browser ripristina lo stesso stato. (Decisione presa durante l'implementazione: la prima versione del design faceva leggere `history.state` al form.)

Alternativa scartata: `#/transactions/new?kind=income`. Aggiunge un indirizzo alla spec `navigation`, e la query dentro l'hash va letta a mano con `useHashLocation`.

### Componente `MonthWaffle.tsx`

- Prende i movimenti del mese, le percentuali e `closed`, e chiama le due funzioni pure.
- Ogni zona è un blocco: intestazione, griglia della zona (CSS grid a 10 colonne, `gap` fisso) e testo di stato. La zona comincia su una riga nuova perché ogni blocco ha la sua griglia. Con percentuali multiple di 10 i blocchi, uno sotto l'altro con lo stesso `gap`, formano il 10×10. Tra una zona e l'altra lo spazio verticale è quello del testo, quindi l'intestazione sta sopra le sue caselle.
- Una casella è un `div` `aspect-[2/1]`, larga il doppio della sua altezza, con il fondo crema e il bordo. Dentro, i segmenti sono `div` in riga da sinistra (`flex`), con larghezza `amount * 100%`. Un segmento `invading` ha lo sfondo a righe diagonali, `repeating-linear-gradient(45deg, colore zona 0 2px, stripe 2px 4px)` con i token.
- Caselle 2:1 e non quadrate (decisione del 2026-12-14, dopo la prima prova): con caselle quadrate il waffle era alto circa 700 px a 360 di larghezza. Le caselle 2:1 dimezzano l'altezza della griglia senza cambiare la struttura, e il conteggio resta onesto perché tutte le caselle hanno la stessa area. Su una casella bassa il riempimento dal basso si leggerebbe male (un quarto di 15 px sono 4 px), quindi si riempie da sinistra. Per lo stesso motivo il testo dice "casella" e non "quadrato". Scartato il layout con i testi a destra della griglia, più basso (circa 270 px) ma con una struttura diversa e il rischio di testi stretti con il carattere ingrandito.
- Transizione: `transition-[width] duration-300 ease-out motion-reduce:transition-none` sui segmenti, con chiavi stabili (indice della casella e bucket del segmento). Quando cambia il valore della casella le larghezze passano dal vecchio al nuovo valore.
- Sezione "Oltre le entrate": sotto le zone, una riga di `min(ceil(overIncomeUnits), 10)` caselle, l'ultima parziale se `overIncomeUnits < 10`. Il testo `+${formatCents(totalSpent − income)} oltre le entrate` c'è sempre. Lo chiede la spec: lo stato non dipende dal colore.
- Entrate a zero: il componente non chiama `assignSquares`. Disegna 100 caselle vuote con `border-dashed`, il testo con il totale delle spese e il pulsante "Aggiungi entrata" (`secondaryButtonClass`).
- Il mese non si ripete nel waffle: è il titolo della schermata, subito sopra.

### Accessibilità

- Le griglie hanno `aria-hidden="true"`. Ogni zona ha uno `span` `sr-only` con la frase completa. L'intestazione e il testo di stato visibili hanno `aria-hidden`, così TalkBack legge una frase per zona e non la ripete.
- La zona non ha `role` né `tabindex`, e nessun handler di tocco: non è un controllo. Lo swipe del mese continua a funzionare sopra il waffle.
- L'icona di avviso (`WarningIcon`) accompagna il testo dello sforamento, come oggi sotto le barre.
- La regola "bersaglio di 48 dp" della richiesta non si applica: le zone non si toccano. L'unico controllo del waffle è "Aggiungi entrata", alto almeno 44 px come gli altri pulsanti.

### Token dei colori

In `src/index.css`, dentro `@theme`:

| Token | Chiaro | Scuro |
| --- | --- | --- |
| `--color-waffle-essentials` | `#5c3a21` | `#f3ede4` |
| `--color-waffle-pleasure` | `#b07c52` | `#b07c52` |
| `--color-waffle-empty` | `#f3ede4` | `transparent` |
| `--color-waffle-empty-border` | `rgb(176 124 82 / 0.5)` | `rgb(176 124 82 / 0.5)` |
| `--color-waffle-stripe` | `#f3ede4` | `var(--color-bg)` |
| `--color-waffle-over` | `var(--color-error)` | `var(--color-error)` |

I valori scuri stanno in un blocco `.dark { … }` che oggi nulla attiva. Il change `dark-theme` sceglierà come attivarlo. Se sceglie un altro meccanismo, il blocco si sposta lì. Nel tema scuro le righe diagonali di Necessità alternano crema e sfondo, perché crema su crema non si vedrebbe.

### Nomi dei bucket

Cambiano solo i `name` di `BUCKETS` ("Necessità", "Desideri", "Risparmio"). Form, vista Categorie e Preferenze li leggono già da lì. Gli `id` restano. `DEFAULT_SETTINGS.idealPct` diventa `{ essentials: 50, pleasure: 30, savings: 20 }`.

### Barre rimosse

Da `MonthScreen` escono le barre, la tacca, le righe di stato e l'invito senza entrate, sostituiti da `<MonthWaffle>`. `idealCents` resta in `summary.ts` e lo usa `zoneTexts`. Gli import rimasti senza uso si tolgono.

### Screenshot dei casi limite

jsdom non disegna, quindi gli screenshot richiedono un browser. Si usa la browser mode di Vitest con Playwright (`@vitest/browser-playwright`, Chromium) e `expect(element).toMatchScreenshot()`. Gira in un progetto Vitest separato, sui file `*.browser.test.tsx`, con lo script `npm run test:screenshots`. `npm test` resta su jsdom e non cambia. Gli screenshot di riferimento sono nel repository, accanto ai test.

Alternativa scartata: screenshot fatti a mano. Non si ripetono e non trovano le regressioni. Le nuove dipendenze sono solo di sviluppo e non entrano nell'APK.

### Design system e regole per i grafici

In `openspec/design.md`:

- **Regola 1.** Il waffle è un'eccezione motivata: confronta quantità con unità uguali che si contano, non angoli o aree libere. Una sola figura mostra la parte sul tutto e lo sforamento da una zona all'altra.
- **Regola 4.** Aggiungere i colori del waffle.
- **Regola 6.** Aggiungere bordo delle caselle vuote, righe diagonali e transizione del valore della casella, che porta un'informazione: è cambiata la scala.
- **Palette.** Il rosso Errore ha un terzo uso, le spese oltre le entrate.
- **"Calcolo ideale e stato dei bucket"** si riscrive per le zone.

### Prova sul telefono

Prova del 2026-12-14 con l'APK `kokufin-0.6.0-debug.apk`: esito positivo, nessun problema segnalato.

## Risks / Trade-offs

- [Contrasto di 2,8:1 tra `#5C3A21` e `#B07C52`] → Scelta consapevole. Spazio tra le caselle, intestazioni di zona e testo di ogni stato bastano a distinguerli. Lo verifica lo scenario "Spazio tra le caselle".
- [Bordo delle caselle vuote (`#B07C52` al 50% su bianco) sotto il 3:1 di WCAG 1.4.11] → Il rimasto è scritto nel testo di ogni zona, e le caselle sono nascoste alle tecnologie assistive. La griglia non è l'unico modo di avere l'informazione. Si misura il contrasto con uno strumento e si annota il valore in `design.md`.
- [Due segmenti di bucket diversi nella stessa casella possono confondere] → Succede solo con parti frazionarie e sforamento insieme, al massimo in poche caselle. I testi restano esatti.
- [Errori di virgola mobile] → Unità calcolate da interi in centesimi, tolleranza `EPS` e test con importi non divisibili (333,33 € su 3.000 €).
- [Il waffle è più alto delle tre barre e spinge giù le tab] → Caselle 2:1 e prova sul telefono. La griglia è larga quanto la colonna, come le righe di testo: un primo limite a 20 rem la lasciava più stretta del testo sui telefoni larghi (prova del 2026-12-14). Le tab restano sticky.
- [Il tema scuro può attivarsi in un altro modo] → I token sono variabili CSS: basta spostare il blocco `.dark`.
- [Chi aveva le percentuali di default mai salvate vede cambiare le zone (da 30/20/50 a 50/30/20)] → È voluto. Chi le aveva salvate non vede cambiamenti. Va scritto nelle note di rilascio.
- [Dipendenze di sviluppo Playwright e Chromium, circa 150 MB in locale] → Solo per `test:screenshots`, che non fa parte di `npm test`.

## Migration Plan

Nessuna migrazione dei dati: `idealPct` mantiene le chiavi, e i backup vecchi e nuovi si ripristinano allo stesso modo. Rollback: si torna alla versione precedente dell'APK. I dati restano compatibili.
