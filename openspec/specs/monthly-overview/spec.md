# monthly-overview Specification

## Purpose

Mostra il riepilogo di un mese: le entrate, le barre dei bucket con il confronto con l'ideale e l'elenco dei movimenti, con il passaggio da un mese all'altro.

## Requirements

### Requirement: Viste del mese
Il sistema SHALL mostrare sotto il riepilogo del mese due tab: "Movimenti", quella di partenza, e "Categorie" (`specs/category-breakdown`). Il mese è lo stesso per entrambe. Il riepilogo resta fuori dalle tab, perché dice quanto si può ancora spendere. Scorrendo la pagina il nome del mese e, sotto, la riga delle tab restano fissi in alto. Lo swipe orizzontale cambia mese e non tab, al contrario di Material: il mese è la navigazione più usata.

#### Scenario: Cambio tab
- **WHEN** l'utente passa da "Movimenti" a "Categorie"
- **THEN** la vista mostra la ripartizione dello stesso mese, e intestazione, riepilogo e "+" restano al loro posto

#### Scenario: Tab fisse in alto
- **WHEN** l'utente scorre un elenco più lungo dello schermo
- **THEN** in cima allo schermo restano visibili il nome del mese e la riga delle tab

#### Scenario: Tab da tastiera
- **WHEN** il focus è su un tab e l'utente preme freccia destra o sinistra
- **THEN** si attiva il tab successivo o precedente, secondo il pattern ARIA dei tab

### Requirement: Elenco movimenti
Il sistema SHALL mostrare nella tab "Movimenti" i movimenti del mese, dal più recente, raggruppati per giorno, con un'intestazione come "Martedì 3". Ogni riga ha icona della categoria, testo, importo e una freccia che dice che la riga si apre. Il testo è la descrizione, con sotto il nome della categoria; senza descrizione è solo il nome. Le entrate sono verdi con "+", le uscite hanno il colore del testo con "−" (U+2212), senza rosso, perché una spesa non è un avviso.

#### Scenario: Ordine dell'elenco
- **WHEN** il mese ha più movimenti
- **THEN** l'elenco le mostra dalla più recente alla meno recente

#### Scenario: Movimenti dello stesso giorno
- **WHEN** più movimenti hanno la stessa data
- **THEN** compaiono sotto una sola intestazione del giorno, dall'ultima inserita

#### Scenario: Entrate e uscite
- **WHEN** il mese ha entrate e uscite
- **THEN** l'importo delle entrate è verde con "+" e quello delle uscite ha il colore del testo con "−"

#### Scenario: Riga che si apre
- **WHEN** il mese ha almeno un movimento
- **THEN** ogni riga ha una freccia verso destra all'estremità destra, dopo l'importo
- **AND** la freccia è decorativa: lo screen reader legge solo descrizione, categoria e importo
- **AND** toccando la riga si apre la modifica del movimento

#### Scenario: Icona della categoria
- **WHEN** il mese ha una spesa "Ristoranti" e un'entrata "Stipendio"
- **THEN** ogni riga ha a sinistra, prima del testo, l'icona della propria categoria in un cerchio con il colore del bucket, verde per l'entrata
- **AND** l'icona è decorativa: lo screen reader legge solo descrizione, categoria e importo

#### Scenario: Riga senza descrizione
- **WHEN** un movimento "Ristoranti" non ha descrizione, o ha una descrizione vuota
- **THEN** la riga mostra tra icona e importo solo "Ristoranti"

#### Scenario: Riga con descrizione
- **WHEN** un movimento "Spesa alimentare" ha la descrizione "mercato"
- **THEN** la riga mostra "mercato" e sotto, più piccolo, "Spesa alimentare"
- **AND** lo screen reader legge "mercato", "Spesa alimentare" e l'importo

#### Scenario: Nota lunga
- **WHEN** un movimento ha una descrizione più lunga di due righe, anche con una parola senza spazi
- **THEN** la riga mostra le prime due righe, poi la categoria, e non si allarga oltre lo schermo

### Requirement: Separatore delle migliaia
Il sistema SHALL scrivere ogni importo in euro con il punto come separatore delle migliaia e la virgola per i decimali, da 1.000 € in su, in tutta l'app: elenco movimenti, riga delle Entrate e suo avviso, numeri e testi del riepilogo, vista Categorie.

#### Scenario: Importo di quattro cifre
- **WHEN** un movimento vale 1234,50 €
- **THEN** l'elenco mostra "1.234,50 €"

#### Scenario: Importo sotto mille
- **WHEN** un movimento vale 999,99 €
- **THEN** l'elenco mostra "999,99 €", senza separatore

#### Scenario: Importo negativo
- **WHEN** il mese ha 1.000 € di entrate e 2.500 € di spese
- **THEN** il riquadro del Risparmio dice "−1.500,00 €", con il segno meno tipografico

#### Scenario: Avviso delle Entrate oltre mille
- **WHEN** il mese ha 1.000 € di entrate, 1.200 € di spese Necessità e 1.200 € di spese Desideri
- **THEN** sotto le Entrate c'è "Hai speso 1.400,00 € più delle entrate"

### Requirement: Vai al mese
Il sistema SHALL permettere di scegliere un mese qualsiasi con il pulsante del calendario nella barra del mese. Il tocco apre il dialog "Vai al mese": l'anno con le frecce per l'anno precedente e il successivo, e sotto i 12 mesi in tre colonne. Non ci sono limiti né sul passato né sul futuro. Il titolo della schermata non è un pulsante.

#### Scenario: Apertura del dialog
- **WHEN** la schermata mostra novembre 2026 e l'utente tocca il pulsante del calendario
- **THEN** si apre il dialog "Vai al mese" con l'anno 2026 e i mesi da gennaio a dicembre, e novembre è evidenziato come mese mostrato

#### Scenario: Scelta di un mese
- **WHEN** nel dialog l'utente tocca marzo
- **THEN** il dialog si chiude e la schermata mostra marzo dell'anno indicato nel dialog

#### Scenario: Cambio anno
- **WHEN** nel dialog aperto su 2026 l'utente tocca la freccia dell'anno precedente e poi giugno
- **THEN** il dialog mostra 2025 senza cambiare il mese della schermata, e dopo il tocco su giugno la schermata mostra giugno 2025

#### Scenario: Mese evidenziato solo nel suo anno
- **WHEN** la schermata mostra novembre 2026 e nel dialog l'utente passa al 2025
- **THEN** nessun mese del 2025 è evidenziato

#### Scenario: Chiusura senza scelta
- **WHEN** il dialog è aperto e l'utente tocca "Annulla", preme Esc o il tasto Indietro
- **THEN** il dialog si chiude e il mese della schermata non cambia, anche se nel dialog era stato cambiato l'anno

#### Scenario: Riapertura
- **WHEN** l'utente cambia anno nel dialog, chiude senza scegliere e lo riapre
- **THEN** il dialog mostra di nuovo l'anno del mese mostrato

#### Scenario: Swipe nel dialog
- **WHEN** il dialog è aperto e l'utente trascina il dito in orizzontale sul dialog
- **THEN** il mese della schermata non cambia

#### Scenario: Un solo spostamento del focus all'apertura
- **WHEN** il dialog si apre
- **THEN** il focus si sposta una sola volta, direttamente sul mese evidenziato, e il dialog non annuncia l'anno finché non cambia con le frecce

#### Scenario: Focus nel dialog
- **WHEN** il dialog si apre
- **THEN** il focus va sul mese evidenziato, o sul primo mese se l'anno mostrato non lo contiene; resta nel dialog finché è aperto; alla chiusura, con o senza scelta, torna sul pulsante del calendario

#### Scenario: Nomi dei controlli del dialog
- **WHEN** lo screen reader legge il dialog
- **THEN** il dialog ha il nome "Vai al mese"; il nome di ogni mese comincia con mese e anno, per esempio "Marzo 2025", e il mese mostrato è segnalato come corrente; le frecce dell'anno hanno un nome con il verbo, per esempio "Mostra il 2025"; il cambio di anno viene annunciato

#### Scenario: Dialog con il carattere ingrandito
- **WHEN** la dimensione del carattere è al 200% o la larghezza è 320 px
- **THEN** il dialog resta leggibile senza scorrimento orizzontale, con i mesi in due colonne se tre non bastano, e ogni mese e freccia ha un'area di tocco di almeno 44 × 44 px

#### Scenario: Titolo per lo screen reader
- **WHEN** lo screen reader raggiunge il titolo e poi il pulsante del calendario, con novembre 2026 mostrato
- **THEN** legge "Novembre 2026" come titolo di primo livello e "Novembre 2026, scegli il mese" come pulsante

#### Scenario: Controlli del mese in gruppo
- **WHEN** l'utente percorre la schermata con lo screen reader o con il Tab
- **THEN** incontra il titolo, le impostazioni, il riepilogo, le tab e l'elenco, poi i controlli del mese riuniti nel gruppo di navigazione "Mese", infine il "+"

### Requirement: Mese chiuso
Il sistema SHALL considerare chiuso un mese dal giorno dopo il suo ultimo giorno, senza azioni dell'utente. Il mese corrente e i mesi futuri sono aperti. Un movimento salvato dopo la chiusura aggiorna il mese. Nel riepilogo cambia solo una didascalia: "da spendere" a mese aperto, "non spesi" a mese chiuso.

#### Scenario: Ultimo giorno del mese
- **WHEN** oggi è il 31 dicembre 2026 e l'utente salva una spesa datata 31 dicembre 2026
- **THEN** dicembre 2026 è ancora aperto e il toast dice solo "Movimento salvato"

#### Scenario: Movimento aggiunto dopo la chiusura
- **WHEN** l'utente salva una spesa di 50 € datata in novembre 2026, che è chiuso
- **THEN** le barre e i testi di novembre includono la spesa
- **AND** compare l'avviso "Mese aggiornato" descritto in `specs/transactions`

### Requirement: Mese senza entrate
Il sistema SHALL mostrare, quando le entrate del mese sono zero, "Entrate 0,00 €" e, per Necessità e Desideri, solo l'importo speso con "spesi", senza barra. Il riquadro del Risparmio contiene "Aggiungi un'entrata per calcolare budget e risparmio" e il pulsante "Aggiungi entrata". Non usa stime dai mesi precedenti.

#### Scenario: Pulsante Aggiungi entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il tipo "Entrata" già scelto

#### Scenario: Stipendio non ancora inserito
- **WHEN** il mese ha 584,30 € di spese Necessità e nessuna entrata
- **THEN** Necessità mostra "584,30 €" e "spesi", senza barra
- **AND** il riquadro del Risparmio ha il testo e il pulsante "Aggiungi entrata"

### Requirement: Aggiornamento delle entrate
Il sistema SHALL ricalcolare budget, tacche e barre ogni volta che cambiano le entrate del mese, comprese le entrate di categoria Rimborsi. Il passaggio delle barre alla nuova larghezza è una transizione breve; con la riduzione delle animazioni attiva il cambio è immediato.

#### Scenario: Entrata extra a metà mese
- **WHEN** il mese ha 2.000 € di entrate e 500 € di spese Necessità al 50%, e l'utente aggiunge un'entrata di 500 €
- **THEN** le Entrate dicono "2.500,00 €" e sotto la barra di Necessità c'è "Spesi 500,00 € su 1.250,00 €"
- **AND** la barra di Necessità passa dal 25% al 20% della larghezza con una transizione breve, e la tacca resta al 50%

#### Scenario: Rimborso
- **WHEN** il mese ha 2.000 € di entrate e l'utente registra un'entrata di 50 € con categoria "Rimborsi"
- **THEN** le entrate diventano 2.050,00 € e i budget si ricalcolano; le spese restano quelle di prima

#### Scenario: Riduzione delle animazioni
- **WHEN** la riduzione delle animazioni è attiva e cambiano le entrate
- **THEN** le barre passano alla nuova larghezza senza transizione

### Requirement: Avviso delle spese oltre le entrate
Il sistema SHALL mostrare, quando le spese superano le entrate, "Hai speso Z più delle entrate" sotto l'importo delle Entrate, nel colore del testo principale, con Z = spese − entrate. Z è lo stesso valore, cambiato di segno, del Risparmio negativo.

#### Scenario: Spese oltre le entrate
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese Necessità e 800 € di spese Desideri
- **THEN** sotto "1.000,00 €" delle Entrate c'è "Hai speso 600,00 € più delle entrate"
- **AND** il riquadro del Risparmio dice "−600,00 €"

#### Scenario: Spese entro le entrate
- **WHEN** le spese del mese non superano le entrate
- **THEN** sotto le Entrate non c'è nessun avviso

### Requirement: Testi di stato del Risparmio
Il sistema SHALL calcolare il Risparmio come entrate − spese Necessità − spese Desideri, anche negativo. L'importo sta in un riquadro a parte, senza barra. Sopra l'obiettivo mostra "+Z sull'obiettivo", con Z = risparmio − obiettivo. Uguale all'obiettivo mostra "Obiettivo raggiunto". Sotto l'obiettivo, anche negativo, mostra l'icona di avviso e "Mancano Z", con Z = obiettivo − risparmio. I testi sono gli stessi a mese aperto e a mese chiuso.

#### Scenario: Sopra l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 100 € di spese Necessità, 100 € di spese Desideri e Risparmio al 20%
- **THEN** il Risparmio dice "+600,00 € sull'obiettivo" con l'importo "800,00 €"

#### Scenario: Inizio mese
- **WHEN** il mese corrente ha 1.000 € di entrate e nessuna spesa, con Risparmio al 20%
- **THEN** il Risparmio dice "+800,00 € sull'obiettivo", anche se il mese non è finito

#### Scenario: Obiettivo raggiunto
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese e Risparmio al 20%
- **THEN** il Risparmio dice "Obiettivo raggiunto", senza icona di avviso

#### Scenario: Sotto l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 900 € di spese Necessità e Risparmio al 20%
- **THEN** il Risparmio ha l'icona di avviso e "Mancano 100,00 €", con l'importo "100,00 €"

#### Scenario: Risparmio negativo
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese Necessità, 800 € di spese Desideri e Risparmio al 20%
- **THEN** il Risparmio ha l'icona di avviso e "Mancano 800,00 €", con l'importo "−600,00 €"

### Requirement: Cambio di mese
Il sistema SHALL mostrare un mese alla volta, partendo da quello corrente, e SHALL permettere di passare a un altro mese con le frecce, con lo swipe o con il dialog "Vai al mese".

#### Scenario: Mese di default
- **WHEN** l'utente apre l'app
- **THEN** vede il mese corrente

#### Scenario: Cambio mese
- **WHEN** l'utente usa le frecce, sceglie un mese con il dialog "Vai al mese" o fa uno swipe
- **THEN** la schermata mostra i dati del mese scelto, senza limiti sul passato. Frecce e swipe si fermano al mese corrente; i mesi futuri si scelgono nel dialog

#### Scenario: Swipe per cambiare mese
- **WHEN** l'utente trascina il dito in orizzontale sulla schermata del mese per più di un quarto della larghezza e lo rilascia
- **THEN** il contenuto segue il dito, esce dal lato dello swipe e il mese nuovo entra dal lato opposto: swipe a sinistra mostra il mese successivo, swipe a destra il precedente. Il titolo mostra il nuovo mese, come con le frecce

#### Scenario: Swipe interrotto
- **WHEN** l'utente rilascia il dito prima di un quarto della larghezza, oppure il gesto è più verticale che orizzontale
- **THEN** il mese non cambia: nel primo caso il contenuto torna al suo posto, nel secondo la pagina scorre in verticale

#### Scenario: Swipe con riduzione delle animazioni
- **WHEN** la riduzione delle animazioni è attiva e l'utente fa uno swipe oltre la soglia
- **THEN** il mese cambia senza scorrimento

#### Scenario: Freccia durante lo scorrimento dello swipe
- **WHEN** l'utente fa uno swipe a sinistra da ottobre 2026 e, mentre il contenuto sta ancora scorrendo, tocca la freccia del mese precedente
- **THEN** valgono entrambi i gesti: lo swipe porta a novembre e la freccia torna indietro di un mese, quindi la schermata mostra ottobre 2026
- **AND** la freccia non viene mai annullata dallo swipe in corso

#### Scenario: Secondo swipe durante lo scorrimento
- **WHEN** l'utente fa uno swipe a sinistra da ottobre 2026 e, mentre il contenuto sta ancora scorrendo, ne fa un altro
- **THEN** il secondo swipe è ignorato e la schermata mostra novembre 2026

#### Scenario: Swipe solo con il dito
- **WHEN** l'utente trascina con il mouse
- **THEN** il mese non cambia: il trascinamento del mouse serve a selezionare il testo. Le frecce restano l'alternativa a un solo tocco per tutti (WCAG 2.5.1)

#### Scenario: Ritorno al mese corrente
- **WHEN** il mese mostrato non è quello corrente, che è dicembre 2026
- **THEN** nella barra del mese compare il pulsante "Dic", che riporta a dicembre 2026 e poi sparisce
- **AND** il suo nome accessibile è "Dic, torna a dicembre 2026" e il focus passa alla freccia del mese precedente

#### Scenario: Fine delle frecce
- **WHEN** il mese mostrato è quello corrente o un mese futuro
- **THEN** la freccia del mese successivo è grigia, è annunciata come disattivata, resta raggiungibile e il tocco non fa nulla

#### Scenario: Swipe al mese corrente
- **WHEN** il mese mostrato è quello corrente e l'utente fa uno swipe a sinistra
- **THEN** il contenuto torna al suo posto e il mese non cambia

#### Scenario: Annuncio del nuovo mese
- **WHEN** il mese cambia con frecce, swipe, dialog o ritorno al mese corrente
- **THEN** lo screen reader annuncia una volta il nome del nuovo mese

### Requirement: Quanto resta
Il sistema SHALL mostrare per il mese selezionato, nell'ordine: la riga delle Entrate, Necessità, Desideri e il riquadro del Risparmio. Per Necessità e Desideri il numero più grande è quanto resta da spendere: il minore tra budget − speso ed entrate − tutte le spese, mai sotto zero. Il budget è percentuale × entrate. Accanto c'è "da spendere" se il mese è aperto e "non spesi" se è chiuso. Sotto la barra c'è "Spesi X su Y", con Y il budget.

#### Scenario: Mese aperto
- **WHEN** dicembre 2026 è il mese corrente e ha 1.850 € di entrate, 808,70 € di spese Necessità e percentuali 50 / 30 / 20
- **THEN** Necessità mostra "116,30 €" e "da spendere", e sotto la barra "Spesi 808,70 € su 925,00 €"

#### Scenario: Mese chiuso
- **WHEN** agosto 2026 è chiuso e ha 1.850 € di entrate e 765 € di spese Necessità al 50%
- **THEN** Necessità mostra "160,00 €" e "non spesi"

#### Scenario: Budget finito
- **WHEN** le spese Desideri sono uguali al budget
- **THEN** Desideri mostra "0,00 €" e "da spendere", senza rosso né icona

#### Scenario: Bucket senza percentuale
- **WHEN** viene mostrata la riga di un bucket
- **THEN** accanto al nome non c'è la percentuale

### Requirement: Budget superato
Il sistema SHALL mostrare, quando lo speso supera il budget, l'eccesso al posto del resto: numero rosso, icona di avviso accanto al nome e "oltre il budget".

#### Scenario: Oltre il budget
- **WHEN** il mese ha 1.850 € di entrate e 778 € di spese Desideri al 30%
- **THEN** Desideri ha l'icona di avviso, "223,00 €" in rosso e "oltre il budget", e sotto la barra "Spesi 778,00 € su 555,00 €"

#### Scenario: Budget allo 0%
- **WHEN** le percentuali sono 70 / 0 / 30 e il mese ha 40 € di spese Desideri
- **THEN** Desideri mostra "40,00 €" in rosso, "oltre il budget" e "Budget allo 0%: ogni spesa lo supera.", senza barra

### Requirement: Entrate che non coprono il budget
Il sistema SHALL spiegare con una nota quando il resto è limitato dalle entrate e non dal budget.

#### Scenario: Entrate insufficienti
- **WHEN** il mese ha 1.850 € di entrate, 1.500 € di spese Necessità e 100 € di spese Desideri al 30%
- **THEN** Desideri mostra "250,00 €" e la nota "Hai ancora 455,00 € di budget, ma solo 250,00 € di entrate. Se li spendi, non risparmi nulla."

#### Scenario: Entrate finite
- **WHEN** le spese hanno raggiunto le entrate e Desideri ha ancora budget
- **THEN** Desideri mostra "0,00 €" e la nota dice quanto budget resta e che le entrate sono finite

### Requirement: Barra con la tacca del budget
Il sistema SHALL disegnare sotto Necessità e Desideri una barra in cui la larghezza piena vale le entrate del mese, uguale per i due bucket. Il riempimento parte da sinistra ed è lungo quanto lo speso. Una tacca segna il budget. La parte oltre la tacca è a righe diagonali rosse; quella prima tiene il colore del bucket: marrone scuro per Necessità, marrone chiaro per Desideri. Una barra oltre le entrate si ferma al 100%.

#### Scenario: Entro il budget
- **WHEN** il mese ha 1.000 € di entrate e 400 € di spese Necessità al 50%
- **THEN** la barra è piena fino al 40% e la tacca è al 50%

#### Scenario: Oltre il budget
- **WHEN** il mese ha 1.000 € di entrate e 700 € di spese Necessità al 50%
- **THEN** la barra è marrone fino alla tacca al 50% e a righe rosse dal 50% al 70%

#### Scenario: Stessa scala
- **WHEN** Necessità e Desideri hanno la stessa spesa
- **THEN** i due riempimenti hanno la stessa lunghezza

### Requirement: Riepilogo accessibile
Il sistema SHALL rendere il riepilogo comprensibile senza colori e con lo screen reader. Barre e testi visibili di Necessità e Desideri sono nascosti alle tecnologie assistive; lo screen reader legge una sola frase per bucket. Righe e barre non reagiscono al tocco.

#### Scenario: Lettura entro il budget
- **WHEN** lo screen reader raggiunge Necessità con 808,70 € spesi su 925 €
- **THEN** legge "Necessità, 116,30 € da spendere, spesi 808,70 € su 925,00 €"

#### Scenario: Lettura oltre il budget
- **WHEN** lo screen reader raggiunge Desideri con 778 € spesi su 555 €
- **THEN** legge "Desideri, 223,00 € oltre il budget, spesi 778,00 € su 555,00 €"

#### Scenario: Scala di grigi
- **WHEN** il riepilogo è visto in scala di grigi
- **THEN** lo sforamento si riconosce da icona, testo e righe diagonali

#### Scenario: Carattere ingrandito
- **WHEN** la larghezza è 320 px o il carattere è al 200%
- **THEN** nomi, numeri e testi vanno a capo senza sovrapporsi e senza scorrimento orizzontale

### Requirement: Mini-grafici dei mesi
Il sistema SHALL mostrare, in ogni cella di "Vai al mese" con entrate, una barra lunga quanto le entrate del mese: prima Necessità, poi Desideri, poi lo spazio vuoto di ciò che resta. La spesa oltre la somma delle quote di Necessità e Desideri è a righe rosse. I tratti sono separati da 2 px di sfondo. Sotto la griglia una legenda dice l'ordine dei tratti.

#### Scenario: Mese entro i budget
- **WHEN** un mese ha 1.000 € di entrate, 400 € di spese Necessità e 200 € di spese Desideri
- **THEN** la barra ha il 40% di Necessità, il 20% di Desideri e il 40% vuoto, senza icona di avviso

#### Scenario: Risparmio intaccato
- **WHEN** un mese ha 1.000 € di entrate, 500 € di spese Necessità, 400 € di spese Desideri e percentuali 50 / 30 / 20
- **THEN** la barra ha un tratto a righe rosse dall'80% al 90% e la cella ha l'icona di avviso

#### Scenario: Mese senza entrate
- **WHEN** un mese ha movimenti ma nessuna entrata
- **THEN** la cella dice "nessuna entrata" e non ha la barra

#### Scenario: Mese vuoto
- **WHEN** un mese non ha movimenti
- **THEN** la cella ha solo il nome del mese

#### Scenario: Legenda
- **WHEN** il dialog è aperto
- **THEN** sotto la griglia c'è "Nella barra, da sinistra a destra:" con Necessità, Desideri e Risparmio e i loro colori

#### Scenario: Lettura di una cella
- **WHEN** lo screen reader raggiunge agosto 2026, con Desideri oltre il budget di 223 €
- **THEN** legge il nome completo del mese e lo stato dei tre bucket con le parole del riepilogo; la barra è nascosta

#### Scenario: Mese vuoto per lo screen reader
- **WHEN** lo screen reader raggiunge marzo 2026, senza movimenti
- **THEN** legge "Marzo 2026, nessun movimento"

### Requirement: Invito della demo web
Il sistema SHALL mostrare nella schermata del mese, solo nella versione web e solo quando non c'è nessun movimento in nessun mese, l'avviso "Demo: i dati restano in questo browser e possono andare persi." e il pulsante "Carica dati di esempio". Il pulsante carica gli stessi dati della pagina Backup, senza conferma.

#### Scenario: Demo vuota
- **WHEN** un visitatore apre la versione web senza movimenti
- **THEN** la schermata del mese mostra l'avviso e il pulsante "Carica dati di esempio"

#### Scenario: Caricamento dei dati
- **WHEN** il visitatore tocca "Carica dati di esempio"
- **THEN** l'app mostra il mese corrente con i dati di esempio e il toast "Dati di esempio caricati"
- **AND** l'avviso e il pulsante non ci sono più, e il focus va sulla tab scelta

#### Scenario: Mese vuoto con movimenti in altri mesi
- **WHEN** la versione web ha movimenti solo a novembre e il visitatore apre dicembre
- **THEN** l'avviso e il pulsante non compaiono

#### Scenario: App Android
- **WHEN** l'app Android non ha movimenti
- **THEN** l'avviso e il pulsante non compaiono
