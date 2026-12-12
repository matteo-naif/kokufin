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

Change rimasti fuori dalla release 0.6.0, uscita il 2026-12-12.

| Change | Contenuto | Stato |
| --- | --- | --- |
| `date-field` | Campo Data del form con lo stesso aspetto del select delle categorie | Da fare |
| `dark-theme` | Tema scuro | Da fare |
| `reset-data` | Cancellazione di tutti i movimenti, con conferma e backup prima | Da fare |
| `talkback-dialog` | TalkBack legge due volte il titolo dei dialog all'apertura | Da fare |
| `demo-release` | APK allegato alle GitHub Releases da un workflow, funzione "Importa dati di esempio" nella sezione Backup, README aggiornato | Da fare |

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
