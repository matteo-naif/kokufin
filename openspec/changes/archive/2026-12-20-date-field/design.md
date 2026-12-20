# Design

## Context

Il form del movimento (`TransactionForm.tsx`) usa `Field` per etichetta, campo ed errore. Il campo Categoria è `CategorySelect`: un `Select.Trigger` di Base UI con `inputClass`, il valore a sinistra (`flex-1`) e `CaretDownIcon` in fondo a destra, con la lista aperta in un portale dentro il componente (quindi dentro `<main>`). Il campo Data è un `<input type="date">` registrato con react-hook-form (`register('date', { setValueAs: v => v || today() })`), valore ISO `YYYY-MM-DD`, default `today()`.

Il Date Picker di shadcn (variante Base UI) non è un componente a sé: è un `Popover` di Base UI con un `Calendar` dentro, e il `Calendar` è `DayPicker` di react-day-picker con le classi del design system. L'ultima versione di react-day-picker è la 10.0.3: stesse props della 9 per quello che serve qui (`mode="single"`, `required`, `selected`, `onSelect`, `defaultMonth`, `locale`, `classNames`, `components`), dipende da `date-fns` 4 e porta i locale in `react-day-picker/locale` (`it`).

## Goals / Non-Goals

**Goals:**

- Il campo Data chiuso è identico al campo Categoria: stessa classe `inputClass`, valore a sinistra, icona in fondo a destra.
- Calendario accessibile: griglia con nomi dei giorni completi in italiano, navigazione con le frecce, Indietro di Android che lo chiude.

**Non-Goals:**

- Scelta rapida di mese e anno (`captionLayout="dropdown"`): con le frecce si arriva lo stesso, e per i movimenti di oggi non serve. Si aggiunge se la prova sul telefono la chiede.
- Limiti alle date (future o passate): il campo nativo non ne ha, e il change non cambia il comportamento.
- Stato vuoto o errore della data: il campo ha sempre un valore (default oggi), come oggi.

## Decisioni

### Popover di Base UI con `DayPicker` (strada A)

Scelta dell'utente: seguire shadcn per coerenza con il select. Struttura:

```
Popover.Root (open controllato)
  Popover.Trigger  → inputClass, flex, testo della data (flex-1) + CalendarBlankIcon
  Popover.Portal container={portalRef}   (dentro <main>, come CategorySelect)
    Popover.Positioner sideOffset={4} align="start"
      Popover.Popup → bordo, sfondo, ombra come Select.Popup
        DayPicker mode="single" required locale={it} selected defaultMonth onSelect
```

- `onSelect` converte la `Date` in `YYYY-MM-DD` con `today(date)` (già in `src/lib/dates.ts`), chiama `onChange` e chiude il popover. Base UI riporta il focus sul trigger alla chiusura.
- `required`: toccare il giorno già scelto non lo deseleziona.
- `defaultMonth` = mese della data scelta, così in modifica il calendario si apre sul mese del movimento.
- Nessun foglio di stile di react-day-picker: solo `classNames` con le classi Tailwind del design system, come fa shadcn. Giorni e frecce `size-11` (44 px), giorno scelto `bg-primary text-white`, oggi in grassetto, frecce `CaretLeftIcon` e `CaretRightIcon` tramite `components.Chevron`.
- Il campo resta controllato da react-hook-form con `Controller`, come la categoria; `register` sull'`input` sparisce.

Alternative considerate:

- **Campo nativo con stile** (strada B, il ripiego). Si nasconde l'indicatore del browser, si aggiunge `CalendarBlankIcon` sopra il campo con `pointer-events-none` e `showPicker()` al tocco. Poco codice e il selettore di Android, ma il testo della data lo decide Chrome (`20/12/2026`, centrato o no secondo la versione) e il selettore resta diverso dalla lista delle categorie.
- **Calendario scritto a mano.** Scartato: griglia, navigazione da tastiera e annunci sono proprio ciò che react-day-picker fa già.

### Componente generico in `src/components/DatePicker.tsx`

Il componente non sa nulla del dominio (riceve e restituisce `YYYY-MM-DD`), quindi va in `src/components/` come `Tabs`. Calendario e popover stanno nello stesso file: shadcn li divide perché il `Calendar` si usa anche da solo, qui serve solo dentro il campo.

Props come `CategorySelect`: `control` da `Field`, `value`, `onChange`, `ref`.

### Nome accessibile: etichetta e data

Un `button` con `<label for>` prende il nome dall'etichetta e non dal contenuto: TalkBack leggerebbe solo "Data, pulsante". Il trigger usa quindi `aria-labelledby="<id etichetta> <id valore>"`, così il nome è "Data 20 dicembre 2026". Serve un `id` sull'etichetta di `Field` (`${id}-label`), unica modifica a `Field`. Il trigger ha già `aria-haspopup="dialog"` ed `aria-expanded` da Base UI.

### Testo della data

`dateLabel(iso)` in `src/lib/dates.ts`, con `Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })`: "20 dicembre 2026", come `monthLabel` ma in minuscolo, perché dentro un campo non è un titolo. Niente `format` di `date-fns`: `Intl` è già lo strumento del progetto.

### Tasto Indietro

`handleBackButton` oggi chiude con Esc solo `[role="listbox"][data-open]`. Il popup del Popover di Base UI ha `role="dialog"` ed è un `div`, non un `<dialog>`: il selettore diventa `[role="listbox"][data-open], [role="dialog"][data-open]`. Un `<dialog>` nativo aperto ha `open`, non `data-open`, quindi resta gestito dal ramo di oggi.

## Prototipo

Come per `category-icons`, prima del codice definitivo si prova sul telefono un prototipo senza test. Criteri:

1. TalkBack legge il campo chiuso come "Data" e la data scelta, in un solo elemento.
2. Con il calendario aperto TalkBack legge il mese, le frecce con un nome ("Vai al mese precedente", "Vai al mese successivo", dal locale `it` di react-day-picker) e ogni giorno con giorno della settimana, numero, mese e anno; il doppio tocco su un giorno lo sceglie e il focus torna sul campo.
3. Indietro con il calendario aperto lo chiude e resta nel form.
4. Con il carattere al massimo il calendario resta dentro lo schermo (al massimo scorre), senza giorni tagliati o sovrapposti.
5. Giorni e frecce sono alti e larghi almeno 44 px.

Se un criterio non si supera e non si corregge, si passa alla strada B.

Esito (2026-12-20, APK 0.6.0 di sviluppo): tutti e cinque i criteri superati sul telefono. Si segue la strada A. Il codice del prototipo era già scritto come definitivo (`DatePicker.tsx`, `dateLabel`, `id` dell'etichetta in `Field`, selettore di `handleBackButton`), quindi resta e riceve i test dei gruppi 3 e 4; la strada B non si applica.

Nel browser il calendario si apre sopra il campo quando sotto non c'è spazio: Base UI ribalta il popup. La spec lo dice.

## Risks / Trade-offs

- [Con il carattere al massimo sette colonne da 44 px più i margini superano la larghezza del telefono] → `size-11` è in `rem` e cresce con il carattere: il popup ha `max-w` della larghezza disponibile e scorre in orizzontale se serve. Criterio 4 del prototipo.
- [react-day-picker 10 è uscito da poco e shadcn potrebbe usare ancora la 9] → le props usate esistono in tutte e due; i test del form coprono il comportamento.
- [Etichette in inglese] → il locale `it` di react-day-picker traduce anche le etichette accessibili (frecce, giorni con "Oggi" e "selezionato"): verificato nel browser.
- [Peso del bundle: react-day-picker e date-fns] → date-fns è modulare e entra solo ciò che react-day-picker usa; si controlla la differenza in `npm run build`.
- [Si perde il selettore di Android, che l'utente conosce] → è la scelta dell'utente; il prototipo verifica che il nuovo calendario sia almeno altrettanto usabile.
