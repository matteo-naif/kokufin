# Roadmap

Change OpenSpec previsti, in ordine. Ogni change ha il suo branch git flow (`feature/<nome-change>`). Quando un change viene archiviato, aggiorna qui il suo stato.

## 0.6.0

Richieste raccolte il 2026-12-03 e divise in cinque change, più due aggiunti il 2026-12-05 e uno il 2026-12-12. Nella release 0.6.0 sono entrati i primi tre; gli altri passano alla 0.7.0.

| Change | Contenuto | Stato |
| --- | --- | --- |
| `ux-polish` | Separatore delle migliaia, "Mese corrente", virgola al posto del punto nell'importo, chevron sulle righe, "Descrizione" dopo l'importo, errori in un riquadro, toast chiudibile con swipe, frecce bloccate dopo lo swipe | Fatto |
| `go-to-month` | Dialog "Vai al mese", aperto dal titolo del mese: anno e griglia dei mesi | Fatto |
| `category-icons` | Un'icona per ogni categoria | Fatto |

## 0.7.0

Change rimasti fuori dalla release 0.6.0, uscita il 2026-12-12, più `compact-transaction-row` e `destructive-actions`, aggiunti lo stesso giorno, e `add-monthly-waffle-50-30-20`, aggiunto il 2026-12-14, e `budget-bars`, aggiunto il 2026-12-17. Nella release 0.7.0 sono entrati i change fatti; gli altri passano alla 0.8.0.

| Change | Contenuto | Stato |
| --- | --- | --- |
| `date-field` | Campo Data del form con lo stesso aspetto del select delle categorie | Fatto |
| `compact-transaction-row` | Riga dell'elenco movimenti più compatta: la descrizione, se c'è, prende il posto del nome della categoria accanto all'icona | Fatto |
| `destructive-actions` | Azioni distruttive in rosso: "Elimina" nel form del movimento e conferma di `ConfirmDialog` ("Elimina", "Ripristina"), stato disattivato grigio per tutti i pulsanti | Fatto |
| `add-monthly-waffle-50-30-20` | Waffle 10×10 al posto delle barre dei bucket nel dettaglio del mese: zone Necessità, Desideri e Risparmio, sforamento a cascata, mese chiuso | Fatto |
| `budget-bars` | Barre con riquadro dell'obiettivo al posto del waffle: una barra per Necessità, Desideri e Risparmio sulla scala delle entrate, sforamento in rosso a righe | Fatto |

## 0.8.0

La release porta nell'app il nuovo aspetto provato nel prototipo, il tema scuro e le correzioni dell'audit WCAG 2.2 AA del 2026-12-24. Comprende anche i change rimasti fuori dalla 0.7.0, uscita il 2026-12-20.

Riferimenti: schermate in `openspec/mockups/0.8.0/`, prototipo navigabile in https://claude.ai/artifact/Xx1aFZ9ejQFgcoouEpcPKU (privato). Dove il prototipo e le spec non coincidono valgono le spec.

I change vanno fatti, chiusi e archiviati **in quest'ordine**: le delta di ognuno sono scritte sulle spec aggiornate da quelli precedenti.

| # | Change | Contenuto | Stato |
| --- | --- | --- | --- |
| 1 | `soft-shapes` | Raggi per ruolo e token di colore mancanti: la base degli altri change | Fatto |
| 2 | `budget-left` | Riepilogo "Quanto resta": numero grande, barra con la tacca del budget, Risparmio in un riquadro | Fatto |
| 3 | `month-toolbar` | Barra del mese in basso, "+" senza etichetta, nome del mese fisso, focus mai coperto né perso | Fatto |
| 4 | `month-picker-bars` | Mini-grafici dei mesi in "Vai al mese" | Fatto |
| 5 | `month-details` | Icone nel colore del bucket, categoria sotto la descrizione, classifica delle categorie con percentuali | Fatto |
| 6 | `preference-models` | Modelli pronti per dividere le entrate, "Su misura" con due regolatori, sezione "Suoni" | Fatto |
| 7 | `undo-delete` | "Annulla" dopo l'eliminazione di un movimento, senza scadenza | Fatto |
| 8 | `dark-theme` | Tema scuro e pagina "Aspetto" | Fatto |
| 9 | `reset-data` | Cancellazione di tutti i movimenti, con conferma e backup prima | Fatto |
| 10 | `demo-release` | Dati di esempio in Backup e, solo nella demo web vuota, nella schermata del mese; APK allegato alle GitHub Releases, README | Fatto |
| 11 | `talkback-dialog` | TalkBack legge due volte il titolo dei dialog all'apertura | Fatto |
| 12 | `instant-preferences` | Preferenze salvate al tocco, senza "Salva", come "Aspetto"; requisito dei suoni accorciato | Da fare |

### Decisioni precedenti che cambiano

- **Raggio unico di 0,25rem** (design system): diventa un raggio per ruolo. `soft-shapes`.
- **"Niente tacca", riquadro dell'obiettivo, tre barre dello stesso colore** (`budget-bars`): la tacca sostituisce il riquadro, Necessità e Desideri hanno due tinte, il Risparmio non ha la barra. `budget-left`.
- **FAB esteso, titolo del mese come pulsante, frecce anche verso il futuro** (`go-to-month`): `month-toolbar`.
- **Categoria solo per lo screen reader nelle righe con descrizione** (`compact-transaction-row`): torna visibile, in piccolo. `month-details`.
- **Barre e niente percentuali nella ripartizione, niente legenda** (regole per i grafici): `month-details` e `month-picker-bars`.

### Dove le spec si scostano dal prototipo

- I nomi accessibili delle frecce restano "Vai a novembre 2026", più precisi di "Mese precedente".
- Gli errori del form restano nel riquadro con icona, e il campo Data resta quello di `date-field`.
- "Elimina" nel form mantiene il cestino.
- I modelli delle Preferenze sono pulsanti di opzione nativi, non pulsanti premuti.

### Prima di chiudere la release

- Fatto il 2026-12-31: provare sul telefono ciò che l'audit non ha potuto verificare: TalkBack su tutte le schermate, tastiera collegata, spaziatura del testo aumentata (WCAG 1.4.12), rotazione dello schermo (1.3.4).
- Controllare il salvataggio nelle impostazioni: "Aspetto" applica la scelta al tocco, "Preferenze" chiede "Salva" e torna al mese. Notato dall'utente il 2026-12-28, provando `dark-theme`. Deciso il 2026-12-31: tutto al tocco, con il change `instant-preferences`; pagina Preferenze riprovata sul telefono lo stesso giorno.
- Dopo il tag `0.8.0`: verificare che l'APK sia allegato alla release e si installi sopra la 0.7.0 generata in locale senza perdere i dati (task 2.3 di `demo-release`, rimasto aperto). Il segreto `DEBUG_KEYSTORE_BASE64` è già su GitHub.
- Controllare in Settings > Pages la sorgente "GitHub Actions", il dominio `kokufin.matteonaif.it` ed "Enforce HTTPS": il merge in `main` pubblica la demo web.
- Portare `version` a `0.8.0` in `package.json` con `git flow release start 0.8.0`, solo su richiesta dell'utente.

## Note per `budget-bars`

Nato dopo `add-monthly-waffle-50-30-20`: provato con dati veri, il waffle rende la lettura più faticosa. Per sapere quanto resta bisogna contare caselle, e lo sforamento a cascata sposta la spesa di una zona dentro un'altra. Si torna a una barra per bucket, simile alle barre di prima del waffle, con le correzioni emerse dalla revisione UX del 2026-12-17.

Mockup dell'ultima versione in `openspec/mockups/budget-bars/`:

1. `1-sotto-budget.png`: entrate 1.000 €, Necessità 100/500, Desideri 100/300, Risparmio 800/200.
2. `2-sforamento-necessita.png`: Necessità 900/500, Desideri 0/300, Risparmio 100/200.
3. `3-senza-entrate.png`: entrate a zero, Necessità 100 €.
4. `4-nessuna-spesa.png`: nessuna spesa, Risparmio 1.000/200.
5. `5-categorie-oltre-le-entrate.png`: Necessità e Desideri 1.200 € ciascuna, oltre le entrate. Nel mockup l'avviso dice "1.40,00€": è un errore di formato, il testo giusto è "1.400,00 €".
6. `6-spese-oltre-le-entrate.png`: Necessità e Desideri 800 € ciascuna, Risparmio −600.

Decisioni prese con l'utente il 2026-12-17:

**Scala e riquadro**

- Una sola scala per tutte le barre: il 100% della larghezza vale le entrate del mese. Due barre della stessa lunghezza valgono lo stesso importo.
- Ogni bucket ha un riquadro con il bordo, largo quanto il suo obiettivo (percentuale × entrate, `idealCents`), allineato a sinistra. Lo spazio vuoto nel riquadro è ciò che resta; la parte di barra che esce dal riquadro è lo sforamento, o il risparmio oltre l'obiettivo.
- Una barra che supera le entrate si ferma al 100% della larghezza e sfuma all'estremità destra, così si capisce che continua. Una barra che vale esattamente le entrate arriva a filo, senza sfumatura.
- Niente tacca: il bordo del riquadro la sostituisce.

**Colori**

- Riempimento normale: `#B07C52` per tutti e tre i bucket (3,59:1 su bianco). Le barre sono separate e ognuna ha il suo nome, quindi le due intensità di marrone non servono più a distinguere Necessità e Desideri. Non schiarirlo oltre: sotto 3:1 non supera WCAG 1.4.11.
- Stato negativo: rosso Errore `#991B1B` a righe diagonali su tutta la barra, anche la parte dentro il riquadro. Le righe servono a chi distingue male il rosso dal marrone (protanopia): la forma, non solo il colore, dice "sforamento". Il rosso si estende dalle spese oltre le entrate allo sforamento di un bucket: è un pericolo vero, coerente con "il rosso solo ai pericoli veri" del design system.
- Risparmio negativo: riquadro vuoto con il bordo rosso continuo. Il bordo tratteggiato è stato scartato, perché nelle interfacce il tratteggio vuol dire "vuoto" o "segnaposto", non "allarme".
- Il colore non porta mai da solo lo stato: ogni stato negativo ha anche `WarningIcon` e un testo.

**Righe e testi**

Ogni riga ha il nome del bucket a sinistra, senza percentuale (la danno il riquadro e "speso / obiettivo"). A destra c'è il testo di stato e, sotto, in testo secondario, "speso / obiettivo". Sotto ancora c'è la barra.

- Entrate: l'importo. Se le spese superano le entrate: `WarningIcon` e "Hai speso Z più delle entrate", nel colore del testo principale. Z è uguale alla parte negativa del Risparmio: i due numeri vengono dallo stesso calcolo.
- Necessità e Desideri entro il budget: "Restano Z", con la regola di oggi: Z è il minore tra budget − speso e entrate − tutte le spese, mai sotto zero. Il testo non dà un permesso che le entrate non coprono. Il mockup 2 qui sbaglia: Desideri deve dire "Restano 100,00 €", non 300.
- Necessità e Desideri oltre il budget: `WarningIcon` e "Sforato di Z".
- Risparmio = entrate − spese Necessità − spese Desideri, anche negativo. Sopra l'obiettivo: "+Z sull'obiettivo". Uguale all'obiettivo: "Obiettivo raggiunto". Sotto l'obiettivo, anche negativo: `WarningIcon` e "Mancano Z", con la barra rossa a righe se il risparmio è positivo e il riquadro a bordo rosso se è negativo.
- Gli stessi testi valgono a mese aperto e a mese chiuso. La distinzione di oggi ("Rimasto finora", "Zona risparmio intaccata", "P% delle entrate") sparisce. Rischio accettato: a inizio mese, appena entrato lo stipendio, il Risparmio dice "+800,00 € sull'obiettivo" anche se il mese non è finito. Il toast "Movimento salvato. Mese aggiornato: …" per i mesi chiusi resta.
- Importi negativi con il segno meno tipografico (−, U+2212), come oggi: il "-600,00€" dei mockup diventa "−600,00 €". Tutti gli importi passano da `formatCents`, compreso l'avviso sulle Entrate. Serve un test con un importo oltre 1.000 € in quell'avviso.

**Mese senza entrate**

- Sotto "Entrate 0,00 €": "Nessuna entrata: obiettivi non calcolabili".
- Necessità e Desideri: solo l'importo speso, senza barra, senza riquadro e senza riga secondaria. Risparmio: "Non calcolabile".
- Resta il pulsante "Aggiungi entrata" (non è nel mockup), che apre il form con il tipo Entrata (`NavState.kind`, già esistente): è l'unica azione che rende leggibile la vista.

**Accessibilità**

- Barre e riquadri sono nascosti alle tecnologie assistive. Ogni riga ha una frase `sr-only`, come oggi il waffle, per esempio "Necessità, 900,00 € su 500,00 €, sforato di 400,00 €".
- Il cambio di larghezza quando cambiano le entrate ha una transizione breve, tolta con la riduzione delle animazioni.
- Da verificare in scala di grigi e con il carattere ingrandito.

**Da togliere**

Waffle e funzioni che servono solo a lui: `assignSquares`, sforamento a cascata, sezione "Oltre le entrate", riga "1 casella = X €", griglia vuota tratteggiata, testi del Risparmio a mese chiuso. I calcoli dei testi restano funzioni pure, testate a parte.

Da aggiornare:

- Spec `monthly-overview`: i requisiti del waffle, da "Riepilogo del mese con il waffle" ad "Waffle accessibile", e "Separatore delle migliaia".
- `openspec/design.md`: sezione "Waffle del mese", colori e contrasti del waffle, "Stack", regole 1, 4 e 6 dei grafici, uso di `WarningIcon` in "Icone", secondo uso del rosso.
- Token: `--color-waffle-*` in `src/index.css` diventano token delle barre. Il tema scuro li definirà in `dark-theme`.
- `README.md`.
- Screenshot di riferimento in `__screenshots__/`.

Da decidere nel change: il colore del bordo del riquadro. Il mockup usa il nero, il design system usa `#857768` per i bordi dei componenti.

## Note per `compact-transaction-row`

Nato dopo `category-icons`: ogni riga dell'elenco movimenti dice la categoria due volte, con l'icona e con il nome scritto. Con la descrizione la riga occupa due o tre righe di testo.

Decisioni prese con l'utente il 2026-12-12:

- Una sola colonna di testo tra icona e importo: la descrizione se c'è, altrimenti il nome della categoria. In codice `t.note || CATEGORY_NAME.get(t.categoryId)`: `||` e non `??`, così anche una descrizione vuota (da un backup scritto a mano) ripiega sulla categoria.
- Corpo normale, al massimo due righe (`line-clamp-2`, `wrap-break-word`); intera si legge nella modifica.
- La descrizione resta facoltativa, il form non cambia. Renderla obbligatoria non evita il ripiego: i movimenti già salvati e i backup vecchi possono non averla.
- Quando si vede la descrizione, il nome della categoria resta in uno `span` `sr-only` prima di essa: TalkBack legge categoria, descrizione e importo come oggi. Niente `aria-label` sul `button`, che dovrebbe ripetere a mano il testo visibile (WCAG 2.5.3).
- Restano la freccia a destra e la vista Categorie com'è.

Da aggiornare: requisito "Elenco movimenti" di `monthly-overview` (con due scenari, riga con e senza descrizione), `openspec/design.md` (sezione "Categorie" e regola 3 dei grafici, che dicono che il nome della categoria resta sempre scritto), `README.md`. Prova sul telefono con dati veri: le righe con descrizione si riconoscono dall'icona?

## Note per `destructive-actions`

Oggi "Elimina" nel form del movimento è un bottone secondario (bordo `#857768`, testo scuro) e la conferma nel `ConfirmDialog` è marrone primario, con lo stesso aspetto di "Salva": il pericolo non si vede.

Decisioni prese con l'utente il 2026-12-12, con il rosso Errore della palette (`#991B1B`, 8,31:1 su bianco, uguale con testo bianco):

- **Form del movimento.** "Elimina" resta un bottone con bordo, con bordo e testo `#991B1B` e `TrashIcon` (Phosphor) prima dell'etichetta. Non pieno: l'azione principale della schermata resta "Salva".
- **`ConfirmDialog`.** Il bottone di conferma diventa pieno, `#991B1B` con testo bianco. Il focus resta su "Annulla". Vale per tutte le conferme, senza un parametro: oggi il dialog serve solo ad azioni distruttive ("Elimina" del movimento, "Ripristina" del backup, e poi `reset-data`). Il parametro si aggiunge quando servirà una conferma non distruttiva.
- Il colore non è l'unico segnale: etichetta, icona e dialog di conferma dicono già l'azione (WCAG 1.4.1).

Da aggiornare: `openspec/design.md`, dove la palette riserva il rosso agli errori di validazione e la sezione "Icone" elenca le icone in uso (aggiungere `TrashIcon`). Le azioni distruttive diventano il secondo uso del rosso, coerente con il motivo per cui le spese non sono rosse: il rosso va solo ai pericoli veri. Nelle spec, i requisiti di `transactions` ("Modificare ed eliminare") e `backup` che descrivono i bottoni, se ne parlano. Se il bottone diventa una classe condivisa, va in `src/components/styles.ts` accanto a `primaryButtonClass` e `secondaryButtonClass`.

## Note per `date-field`

Nato durante `category-icons`. Il campo Categoria del form diventa un select Base UI: campo con il valore a sinistra (icona e nome) e un chevron in fondo a destra. Il campo Data resta un `<input type="date">` nativo, con l'icona del calendario e la resa di Chrome per Android, quindi i due campi, uno sotto l'altro, non sembrano dello stesso form.

- Obiettivo: stesso aspetto per i due campi (altezza, padding, font, bordo, icona a destra), senza perdere il selettore di data di Android e l'accessibilità del campo nativo.
- Da valutare nel change: stile del campo nativo (per esempio un'icona Phosphor `CalendarBlankIcon` al posto di quella del browser) oppure un campo che apre un selettore fatto a mano. Base UI non ha un selettore di date.
- Si prova sul telefono, con TalkBack e con il carattere ingrandito, come per il select.

## Note per `talkback-dialog`

Su Android con TalkBack, quando si apre un `<dialog>` (`ConfirmDialog`, `MonthPickerDialog`) il titolo viene letto due volte. L'albero di accessibilità (da `chrome://inspect`) mostra il `dialog` con il nome preso da `aria-labelledby` e, al suo interno, un `heading` con lo stesso testo. Il focus va su "Annulla".

Prove già fatte sul telefono:

1. **Rimasta nel codice** (task 6.0a e 6.0c di `go-to-month`). `autofocus` impostato prima di `showModal()` al posto di `focus()` chiamato dopo, così il focus si sposta una volta sola. L'anno del dialog "Vai al mese" sta in una regione live `sr-only`, riempita solo quando si usano le frecce. Le letture ripetute di "Vai al mese, 2026, Annulla" sono diminuite, ma il problema resta.
2. **Annullata.** `aria-hidden="true"` sull'`h2`, con `aria-labelledby` lasciato sul dialog. Il titolo non si ripete più, ma in "Vai al mese" TalkBack legge quattro volte "2026, Annulla". Ipotesi: Chrome per Android non usa un nodo nascosto come nome e legge il testo del dialog.
3. **Annullata.** `aria-label` sul dialog e `aria-hidden` sull'`h2`: il problema resta.

4. **Scartata** (change `talkback-dialog`, 2026-12-31). Focus iniziale sull'`h2`, senza `aria-labelledby`: il titolo si sente tre volte.
5. **Scartata** (stesso change). `aria-label` sul dialog e titolo visibile come `p`: non cambia nulla.
6. **Non eseguibile** (stesso change). Aggiornamento di WebView: la 159.0.8154.107 è già l'ultima offerta dal Play Store.
7. **Adottata** (stesso change). `ModalDialog` su Base UI: il riquadro compare senza ruolo e dopo 150 ms riceve insieme `role="dialog"` e focus. Il titolo si sente una volta in tutti e cinque i dialog. Il `Dialog` di Base UI senza questo accorgimento non basta.

Causa: la WebView annuncia il dialog quando compare e di nuovo quando il focus ci entra. I dettagli sono nel design del change.

Le verifiche vanno fatte sul dispositivo: jsdom non riproduce gli annunci di TalkBack.
