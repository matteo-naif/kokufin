# Design

## Context

Le categorie sono in `src/config/categories.ts`: `EXPENSE_CATEGORIES` (13, con `bucket`) e `INCOME_CATEGORIES` (3), più la mappa `CATEGORY_NAME` (id → nome) usata da `MonthScreen` e `CategoryBreakdown`. Le icone vengono tutte da `@phosphor-icons/react`, con peso, dimensione, colore e `aria-hidden` fissati da `IconProvider`. Il form sceglie la categoria con un `<select>` nativo dentro `Field`, con lo stile `inputClass`. Il backup rifiuta i movimenti con un `categoryId` sconosciuto (`backup.ts`), quindi ogni movimento salvato ha una categoria della config.

## Goals / Non-Goals

**Goals:**
- Un'icona fissa per ognuna delle 16 categorie, scelta nel codice insieme all'`id`.
- Stessa icona nei tre punti: elenco movimenti, vista Categorie, form.

**Non-Goals:**
- Icone scelte o cambiate dall'utente.
- Un menu del select scritto da zero: se il select nativo non basta, si usa Base UI, non un componente nostro.
- Il dialog con Base UI: la doppia lettura del titolo si affronta in `talkback-dialog`.
- Icone per i bucket.

## Decisions

### Icona nella config, accanto a `id` e `name`

`Category` riceve il campo `icon: Icon` (il tipo dei componenti Phosphor). Accanto a `CATEGORY_NAME` nasce `CATEGORY_ICON`, mappa id → componente, costruita allo stesso modo. Chi mostra una categoria legge le due mappe.

Alternativa scartata: una mappa id → icona in un file a parte o dentro una feature. L'icona appartiene alla categoria come il nome, ed è usata da due feature (`month` e `transactions`), quindi sta in `src/config/`. `src/config/` importa così componenti React: si accetta, perché sono valori costanti e non logica.

L'icona non entra nel modello dati né nel backup: si ricava dall'`id`, che non cambia mai.

### Scelta delle icone

Tutte esistono in `@phosphor-icons/react` 2.1 con il suffisso `Icon`:

| id | Nome | Icona |
| --- | --- | --- |
| `housing` | Casa (affitto/mutuo) | `HouseIcon` |
| `utilities` | Bollette | `LightningIcon` |
| `groceries` | Spesa alimentare | `ShoppingCartIcon` |
| `transport` | Trasporti | `BusIcon` |
| `health` | Salute | `FirstAidKitIcon` |
| `phone-internet` | Telefono e internet | `WifiHighIcon` |
| `insurance` | Assicurazioni | `ShieldCheckIcon` |
| `restaurants` | Ristoranti | `ForkKnifeIcon` |
| `entertainment` | Svago | `TicketIcon` |
| `travel` | Viaggi | `AirplaneIcon` |
| `clothing` | Abbigliamento | `TShirtIcon` |
| `subscriptions` | Abbonamenti | `ArrowsClockwiseIcon` |
| `gifts` | Regali | `GiftIcon` |
| `salary` | Stipendio | `BriefcaseIcon` |
| `extra` | Entrate extra | `CoinsIcon` |
| `refunds` | Rimborsi | `ArrowUUpLeftIcon` |

Le icone sono tutte diverse, e un test lo verifica. La tabella si può rivedere sul telefono senza cambiare spec né task.

### Aspetto e accessibilità

Peso, dimensione e `aria-hidden` restano quelli di `IconProvider`: le icone delle categorie non passano props. Il colore è `currentColor`, quindi quello del nome accanto. Le icone sono decorative (WCAG 1.1.1): il nome della categoria è sempre scritto, quindi lo screen reader legge le righe come oggi e i test di nome accessibile non cambiano.

### Elenco movimenti

Nel `button` della riga l'icona è il primo figlio, prima dello `span` con categoria e descrizione, con `shrink-0`. Il `gap-4` della riga c'è già. È la *leading icon* delle liste di Material. La riga resta alta almeno 44 px.

### Vista Categorie

L'icona sta nello `span` del nome, prima del testo, con `inline-flex items-center gap-2`. La barra sotto non cambia: parte sempre dal bordo sinistro, così la linea di base resta unica (regola 2 dei grafici).

La regola 6 ("Meno disordine") vieta gli elementi che non portano informazione. L'icona ripete in parte il nome, ma aiuta a trovare una categoria nella lista senza leggerla tutta, ed è la stessa dell'elenco movimenti. Si aggiunge un'eccezione esplicita alla regola 3 di `openspec/design.md`: l'icona della categoria accompagna il nome, nel suo colore, e non lo sostituisce.

### Form: prima il prototipo, poi la strada

Il `<select>` nativo non mostra icone nelle voci. Per averle serve un select disegnato nella pagina. Si usa Base UI (`@base-ui/react`, 1.9), la libreria senza stili usata da shadcn: `Select.Item` accetta qualsiasi contenuto, `Select.Value` accetta una funzione per il campo chiuso, `Select.Group` e `Select.GroupLabel` sostituiscono gli `optgroup`. Gli stili restano le classi Tailwind del design system.

Base UI cambia però una scelta presa con TalkBack: `openspec/design.md`, "Categorie", ha scelto il select nativo perché il campo è un solo elemento e la lista è quella di sistema. Il campo chiuso di Base UI resta un solo elemento, ma la lista diventa un elenco nella pagina, e nessun test in jsdom dice come la legge TalkBack. Quindi prima si prova sul telefono.

**Prototipo.** Un select Base UI con le categorie di spesa nei due gruppi e le icone, al posto di quello nativo nel form, solo per la prova: niente test, niente validazione, nessuna modifica a `backButton.ts` oltre a quella che serve a verificare il criterio 3. APK con `npm run apk`. Criteri, tutti necessari:

1. Con TalkBack il campo chiuso è un solo elemento e si legge con etichetta e valore, per esempio "Categoria, Ristoranti".
2. Nella lista aperta TalkBack annuncia i titoli dei gruppi e le voci, e la scelta chiude la lista e riporta il focus sul campo.
3. Il tasto Indietro di Android con la lista aperta chiude la lista e resta nel form.
4. Con il carattere di sistema al massimo la lista si scorre fino all'ultima voce e niente esce dallo schermo.
5. Ogni voce è alta almeno 44 px.

L'esito si scrive in questo design, sotto il prototipo, con data e criteri non superati. Il codice del prototipo si butta in entrambi i casi: la versione definitiva si scrive con i test.

**Esito (2026-12-12): prototipo superato, si segue la strada A.** Prima prova: criteri 1, 3, 4 e 5 superati; criterio 2 no, perché TalkBack non annunciava i titoli dei gruppi. Base UI mette `aria-hidden` su `Select.GroupLabel` e lo usa solo come nome del gruppo (`aria-labelledby` su `role="group"`), e TalkBack su Chrome per Android non legge il nome del gruppo. Con `aria-hidden={false}` sul titolo, TalkBack lo legge scorrendo la lista: seconda prova superata. Nella stessa prova il chevron stava subito dopo il valore e non in fondo a destra: `Select.Value` deve occupare la riga (`flex-1`).

**Strada A, Base UI (prototipo superato).**
- Nuovo componente `src/features/transactions/CategorySelect.tsx`: lo usa solo il form e conosce le categorie, quindi sta nella feature. Rende `Select.Root` con `Select.Trigger` (icona e nome della categoria scelta, `CaretDownIcon`), `Select.Positioner` e `Select.Popup` con un `Select.Group` per bucket (spese) o le sole voci (entrate). Ogni voce: icona, nome, `CheckIcon` sulla voce scelta. I titoli dei gruppi non hanno `aria-hidden` (`aria-hidden={undefined}` toglie quello di Base UI) e `Select.Value` ha `flex-1`, come dall'esito della prova. Nel prototipo c'era `aria-hidden={false}`: per TalkBack è lo stesso, ma axe lo segnala come `aria-required-children`. La lista si apre in un `Select.Portal` con `container` dentro il componente, quindi dentro `<main>`, e non in fondo a `<body>`: altrimenti axe segnala `region`, testo fuori dai landmark.
- Nel form il campo passa da `register` a `Controller` di react-hook-form, con la regola `required: 'Scegli una categoria.'`. Il `ref` del `Controller` va al `Select.Trigger`, così il focus sul primo campo non valido continua a funzionare. `Field` passa al trigger `id`, `aria-invalid` e `aria-describedby`; l'etichetta "Categoria" resta la `<label>` di `Field`, collegata al trigger con `htmlFor`/`id`. Se Base UI non accetta il nome dalla `<label>` del `button`, si usa `aria-labelledby`. Il cambio di tipo continua ad azzerare la categoria con `setValue('categoryId', '')`.
- Testo di attesa nel trigger: "Scegli una categoria", come oggi.
- Tasto Indietro: `handleBackButton` chiude prima la lista aperta, poi il `<dialog>`, poi va indietro. La lista si chiude come con Esc: un `keydown` Escape inviato all'elemento con il focus, che Base UI gestisce. Il modo esatto per riconoscere la lista aperta (attributo o ruolo del popup) si fissa dal prototipo.
- Test del form riscritti: si apre il trigger con un clic e si sceglie la voce per nome, al posto di `selectOptions`. Se jsdom non posiziona il popup (floating-ui), si accetta: i test controllano ruoli, nomi e valore, non la posizione.
- `openspec/design.md`: in "Stack" la riga di Base UI; in "Categorie" il nuovo select e il motivo per cui sostituisce quello nativo, con l'esito della prova; in "Tasto Indietro" la lista aperta.
- Delta di `transactions`: lo scenario "Scelta della categoria" diventa un menu del design system con le icone nelle voci, al posto del menu nativo.

**Strada B, select nativo (prototipo non superato).** Non applicata: il prototipo è passato.
`Field` resta com'è. Nel form il `<select>` è avvolto in un `div relative`. Se `categoryId` (osservato con `useWatch`) è una categoria nota, l'icona è posizionata in assoluto a sinistra, centrata in verticale, con `pointer-events-none`, e il select riceve `pl-10` al posto del `px-3` di sinistra. Con "Scegli una categoria" non c'è icona e il padding resta quello di `inputClass`. Le voci della lista restano solo testo.

Alternative scartate per la strada B:
- Icona fuori dal campo, a sinistra: il campo si stringe e non è più allineato agli altri.
- Icona fissa generica (`TagIcon`) quando non c'è scelta: aggiunge un elemento senza informazione.

In tutte e due le strade il testo del campo si sposta a destra quando compare l'icona: succede solo al momento della scelta, che l'utente ha appena fatto.

## Risks / Trade-offs

- [Icona poco chiara per una categoria, per esempio Abbonamenti o Rimborsi] → il nome resta sempre scritto; la tabella si cambia senza toccare spec né struttura.
- [Una categoria nuova senza icona] → il campo `icon` è obbligatorio nel tipo `Category`: TypeScript blocca la build.
- [Il prototipo passa ma la versione definitiva si comporta diversamente, per esempio per `Controller` o `aria-describedby`] → la verifica finale sul telefono (task 8.2) ripete i criteri del prototipo.
- [Base UI aggiunge una dipendenza per un solo componente] → si accetta solo se il prototipo passa; con la strada B non entra.
- [Strada B: il `pl-10` del select si somma male a `inputClass`] → con Tailwind 4 `px-3` e `pl-10` nella stessa classe si risolvono per ordine nel CSS generato; si verifica a vista e, se serve, si usa `pl-10!` o una classe separata.
