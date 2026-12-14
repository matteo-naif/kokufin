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

Change rimasti fuori dalla release 0.6.0, uscita il 2026-12-12, più `compact-transaction-row` e `destructive-actions`, aggiunti lo stesso giorno, e `add-monthly-waffle-50-30-20`, aggiunto il 2026-12-14.

| Change | Contenuto | Stato |
| --- | --- | --- |
| `date-field` | Campo Data del form con lo stesso aspetto del select delle categorie | Da fare |
| `dark-theme` | Tema scuro | Da fare |
| `reset-data` | Cancellazione di tutti i movimenti, con conferma e backup prima | Da fare |
| `talkback-dialog` | TalkBack legge due volte il titolo dei dialog all'apertura | Da fare |
| `demo-release` | APK allegato alle GitHub Releases da un workflow, funzione "Importa dati di esempio" nella sezione Backup, README aggiornato | Da fare |
| `compact-transaction-row` | Riga dell'elenco movimenti più compatta: la descrizione, se c'è, prende il posto del nome della categoria accanto all'icona | Da fare |
| `destructive-actions` | Azioni distruttive in rosso: "Elimina" nel form del movimento e conferma di `ConfirmDialog` ("Elimina", "Ripristina") | Da fare |
| `add-monthly-waffle-50-30-20` | Waffle 10×10 al posto delle barre dei bucket nel dettaglio del mese: zone Necessità, Desideri e Risparmio, sforamento a cascata, mese chiuso | In corso |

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

## Note per `demo-release`

Obiettivo: chi vede il repository su GitHub deve poter provare l'app senza generare l'APK da sé. Tutto in un solo change e in un solo branch (`feature/demo-release`).

- **APK nelle release.** Un workflow GitHub Actions, avviato da un tag di versione (senza prefisso, es. `0.7.0`), genera l'APK e lo allega alla GitHub Release del tag. L'APK di debug è firmato con la chiave di debug, quindi Android avvisa all'installazione. Un APK release firmato richiede keystore e secret nel repository: da valutare nel change.
- **Dati di esempio.** Nella sezione Backup delle impostazioni, una funzione "Importa dati di esempio" carica movimenti dimostrativi su più mesi, con entrate e spese in tutti e tre i bucket, così barre e categorie si vedono subito. Da decidere nel change: se sostituisce i dati esistenti o si aggiunge, e la conferma prima dell'import.
- **README.** La sezione "Installare l'app" rimanda all'ultima release e spiega come caricare i dati di esempio.

## Note per `talkback-dialog`

Su Android con TalkBack, quando si apre un `<dialog>` (`ConfirmDialog`, `MonthPickerDialog`) il titolo viene letto due volte. L'albero di accessibilità (da `chrome://inspect`) mostra il `dialog` con il nome preso da `aria-labelledby` e, al suo interno, un `heading` con lo stesso testo. Il focus va su "Annulla".

Prove già fatte sul telefono:

1. **Rimasta nel codice** (task 6.0a e 6.0c di `go-to-month`). `autofocus` impostato prima di `showModal()` al posto di `focus()` chiamato dopo, così il focus si sposta una volta sola. L'anno del dialog "Vai al mese" sta in una regione live `sr-only`, riempita solo quando si usano le frecce. Le letture ripetute di "Vai al mese, 2026, Annulla" sono diminuite, ma il problema resta.
2. **Annullata.** `aria-hidden="true"` sull'`h2`, con `aria-labelledby` lasciato sul dialog. Il titolo non si ripete più, ma in "Vai al mese" TalkBack legge quattro volte "2026, Annulla". Ipotesi: Chrome per Android non usa un nodo nascosto come nome e legge il testo del dialog.
3. **Annullata.** `aria-label` sul dialog e `aria-hidden` sull'`h2`: il problema resta.

Oggi il codice usa `aria-labelledby` con l'`h2` visibile agli screen reader, come prima delle prove 2 e 3.

Le verifiche vanno fatte sul dispositivo: jsdom non riproduce gli annunci di TalkBack.
