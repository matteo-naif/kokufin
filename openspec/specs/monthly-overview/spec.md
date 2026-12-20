# monthly-overview Specification

## Purpose

Mostra il riepilogo di un mese: le entrate, le barre dei bucket con il confronto con l'ideale e l'elenco dei movimenti, con il passaggio da un mese all'altro.

## Requirements

### Requirement: Viste del mese
Il sistema SHALL mostrare sotto le barre dei bucket due tab: "Movimenti", con l'elenco movimenti, e "Categorie", con la ripartizione per categoria (`specs/category-breakdown`). Le barre restano fuori dalle tab e sono sempre visibili: dicono quanto si può ancora spendere, e servono anche guardando le categorie, per capire dove intervenire. Le tab separano due letture dello stesso dettaglio, in ordine di tempo o per categoria, come vuole Material. "Movimenti" è la tab di partenza. Il mese selezionato è lo stesso per entrambe. Scorrendo la pagina la riga delle tab resta fissa in alto (sticky), così con un elenco lungo si cambia vista senza tornare su. In Material lo swipe orizzontale sul contenuto passa da una tab all'altra; qui cambia mese, perché il mese è la navigazione più usata e le tab sono solo due, a un tocco di distanza.

#### Scenario: Cambio tab
- **WHEN** l'utente passa da "Movimenti" a "Categorie"
- **THEN** la vista mostra la ripartizione dello stesso mese, e intestazione, barre dei bucket e "+" restano visibili

#### Scenario: Tab fisse in alto
- **WHEN** l'utente scorre un elenco più lungo dello schermo
- **THEN** la riga delle tab resta visibile in cima allo schermo

#### Scenario: Tab da tastiera
- **WHEN** il focus è su un tab e l'utente preme freccia destra o sinistra
- **THEN** si attiva il tab successivo o precedente, secondo il pattern ARIA dei tab

### Requirement: Elenco movimenti
Il sistema SHALL mostrare nella tab "Movimenti" l'elenco dei movimenti del mese, dal più recente, raggruppati per giorno. Ogni giorno ha un'intestazione con giorno della settimana e numero (per esempio "Martedì 3"), senza mese né anno: il mese è già nel titolo. Ogni riga mostra a sinistra l'icona della categoria, poi una sola colonna di testo, l'importo e una freccia che dice che la riga si apre. La colonna di testo mostra la descrizione se c'è e non è vuota, altrimenti il nome della categoria; è in corpo normale e si ferma a due righe: intera si legge nella modifica. Quando si vede la descrizione, il nome della categoria resta per lo screen reader, letto prima della descrizione. L'importo delle entrate è verde con il segno "+"; quello delle uscite ha il colore del testo con il segno meno tipografico (−, U+2212), senza rosso, perché una spesa non è un avviso.

#### Scenario: Ordine dell'elenco
- **WHEN** il mese ha più movimenti
- **THEN** l'elenco le mostra dalla più recente alla meno recente

#### Scenario: Movimenti dello stesso giorno
- **WHEN** più movimenti hanno la stessa data
- **THEN** compaiono sotto una sola intestazione del giorno, dall'ultima inserita

#### Scenario: Entrate e uscite
- **WHEN** il mese ha entrate e uscite
- **THEN** l'importo delle entrate è verde con "+" e quello delle uscite ha il colore del testo con "−"

#### Scenario: Riga senza descrizione
- **WHEN** un movimento "Ristoranti" non ha descrizione, o ha una descrizione vuota
- **THEN** la riga mostra tra icona e importo il nome "Ristoranti"

#### Scenario: Riga con descrizione
- **WHEN** un movimento "Spesa alimentare" ha la descrizione "mercato"
- **THEN** la riga mostra tra icona e importo solo "mercato", in corpo normale, senza il nome della categoria scritto
- **AND** lo screen reader legge "Spesa alimentare", poi "mercato", poi l'importo

#### Scenario: Nota lunga
- **WHEN** un movimento ha una descrizione più lunga di due righe, anche con una parola senza spazi
- **THEN** la riga mostra le prime due righe della descrizione e non si allarga oltre lo schermo

#### Scenario: Riga che si apre
- **WHEN** il mese ha almeno un movimento
- **THEN** ogni riga ha una freccia verso destra all'estremità destra, dopo l'importo
- **AND** la freccia è decorativa: lo screen reader legge solo categoria, descrizione e importo
- **AND** toccando la riga si apre la modifica del movimento

#### Scenario: Icona della categoria
- **WHEN** il mese ha una spesa "Ristoranti" e un'entrata "Stipendio"
- **THEN** ogni riga ha a sinistra, prima del testo, l'icona della propria categoria, diversa per le due righe
- **AND** l'icona è decorativa: lo screen reader legge solo categoria, descrizione e importo

### Requirement: Separatore delle migliaia
Il sistema SHALL scrivere ogni importo in euro con il punto come separatore delle migliaia e la virgola per i decimali, da 1.000 € in su, in tutta l'app: elenco movimenti, riga delle Entrate e suo avviso, testi di stato e "speso / obiettivo" dei bucket, vista Categorie.

#### Scenario: Importo di quattro cifre
- **WHEN** un movimento vale 1234,50 €
- **THEN** l'elenco mostra "1.234,50 €"

#### Scenario: Importo sotto mille
- **WHEN** un movimento vale 999,99 €
- **THEN** l'elenco mostra "999,99 €", senza separatore

#### Scenario: Importo negativo
- **WHEN** il mese ha 1.000 € di entrate e 2.500 € di spese
- **THEN** la riga del Risparmio dice "−1.500,00 € / 200,00 €", con il segno meno tipografico

#### Scenario: Avviso delle Entrate oltre mille
- **WHEN** il mese ha 1.000 € di entrate, 1.200 € di spese Necessità e 1.200 € di spese Desideri
- **THEN** sotto le Entrate c'è "Hai speso 1.400,00 € più delle entrate"

### Requirement: Vai al mese
Il sistema SHALL permettere di scegliere un mese qualsiasi dal titolo della schermata del mese. Il titolo è un pulsante con una freccia in giù accanto al nome del mese. Sotto il titolo restano le frecce del mese precedente e successivo. Il tocco apre il dialog "Vai al mese": l'anno con le frecce per l'anno precedente e il successivo, e sotto i 12 mesi in tre colonne. Non ci sono limiti né sul passato né sul futuro.

#### Scenario: Apertura del dialog
- **WHEN** la schermata mostra novembre 2026 e l'utente tocca il titolo "Novembre 2026"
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

#### Scenario: Titolo per lo screen reader
- **WHEN** lo screen reader raggiunge il titolo
- **THEN** legge un pulsante il cui nome comincia con il testo visibile e dice cosa fa, per esempio "Novembre 2026, scegli il mese"; dopo un cambio di mese con frecce, swipe, dialog o "Mese corrente" annuncia il nuovo mese

#### Scenario: Controlli del mese in gruppo
- **WHEN** l'utente percorre l'intestazione con lo screen reader o con il Tab
- **THEN** incontra prima i controlli del mese, nel gruppo di navigazione "Mese": il titolo, le frecce del mese precedente e successivo e, se c'è, "Mese corrente"; solo dopo il pulsante delle impostazioni. Frecce e "Mese corrente" stanno sotto il titolo, l'ingranaggio in una colonna a destra

#### Scenario: Un solo spostamento del focus all'apertura
- **WHEN** il dialog si apre
- **THEN** il focus si sposta una sola volta, direttamente sul mese evidenziato, e il dialog non annuncia l'anno finché non cambia con le frecce

#### Scenario: Focus nel dialog
- **WHEN** il dialog si apre
- **THEN** il focus va sul mese evidenziato, o sul primo mese se l'anno mostrato non lo contiene; resta nel dialog finché è aperto; alla chiusura, con o senza scelta, torna sul titolo

#### Scenario: Nomi dei controlli del dialog
- **WHEN** lo screen reader legge il dialog
- **THEN** il dialog ha il nome "Vai al mese"; ogni mese ha il nome completo con l'anno, per esempio "Marzo 2025", e il mese mostrato è segnalato come corrente; le frecce dell'anno hanno un nome con il verbo, per esempio "Mostra il 2025"; il cambio di anno viene annunciato

#### Scenario: Dialog con il carattere ingrandito
- **WHEN** la dimensione del carattere è al 200% o la larghezza è 320 px
- **THEN** il dialog resta leggibile senza scorrimento orizzontale e ogni mese e freccia ha un'area di tocco di almeno 44 × 44 px

### Requirement: Mese chiuso
Il sistema SHALL considerare chiuso un mese dal giorno dopo il suo ultimo giorno, senza azioni dell'utente. Il mese corrente e i mesi futuri sono aperti. Un movimento salvato dopo la chiusura aggiorna il mese. Il riepilogo del mese ha gli stessi testi a mese aperto e a mese chiuso.

#### Scenario: Ultimo giorno del mese
- **WHEN** oggi è il 31 dicembre 2026 e l'utente salva una spesa datata 31 dicembre 2026
- **THEN** dicembre 2026 è ancora aperto e il toast dice solo "Movimento salvato"

#### Scenario: Movimento aggiunto dopo la chiusura
- **WHEN** l'utente salva una spesa di 50 € datata in novembre 2026, che è chiuso
- **THEN** le barre e i testi di novembre includono la spesa
- **AND** compare l'avviso "Mese aggiornato" descritto in `specs/transactions`

### Requirement: Mese senza entrate
Il sistema SHALL mostrare, quando le entrate del mese sono zero, "Entrate 0,00 €" e sotto "Nessuna entrata: obiettivi non calcolabili". Necessità e Desideri mostrano solo l'importo speso, senza barra, riquadro né riga secondaria. Il Risparmio dice "Non calcolabile". Sotto c'è il pulsante "Aggiungi entrata". Non usa stime dai mesi precedenti.

#### Scenario: Stipendio non ancora inserito
- **WHEN** il mese ha 100 € di spese Necessità e nessuna entrata
- **THEN** sotto le Entrate c'è "Nessuna entrata: obiettivi non calcolabili"
- **AND** Necessità dice "100,00 €", Desideri "0,00 €" e Risparmio "Non calcolabile", senza barre né riquadri

#### Scenario: Pulsante Aggiungi entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il tipo "Entrata" già scelto

### Requirement: Aggiornamento delle entrate
Il sistema SHALL ricalcolare scala, riquadri e barre ogni volta che cambiano le entrate del mese, comprese le entrate di categoria Rimborsi. Il passaggio delle barre e dei riquadri alla nuova larghezza è una transizione breve; con la riduzione delle animazioni attiva il cambio è immediato.

#### Scenario: Entrata extra a metà mese
- **WHEN** il mese ha 2.000 € di entrate e 500 € di spese Necessità al 50%, e l'utente aggiunge un'entrata di 500 €
- **THEN** le Entrate dicono "2.500,00 €" e Necessità dice "500,00 € / 1.250,00 €"
- **AND** la barra di Necessità passa dal 25% al 20% della larghezza con una transizione breve, e il riquadro resta al 50%

#### Scenario: Rimborso
- **WHEN** il mese ha 2.000 € di entrate e l'utente registra un'entrata di 50 € con categoria "Rimborsi"
- **THEN** le entrate diventano 2.050,00 € e gli obiettivi si ricalcolano; le spese restano quelle di prima

#### Scenario: Riduzione delle animazioni
- **WHEN** la riduzione delle animazioni è attiva e cambiano le entrate
- **THEN** barre e riquadri passano alla nuova larghezza senza transizione

### Requirement: Riepilogo del mese con le barre
Il sistema SHALL mostrare, per il mese selezionato, la riga delle Entrate e una riga con una barra per ognuno dei tre bucket, in ordine Necessità, Desideri, Risparmio. Non ci sono altre visualizzazioni della regola nel dettaglio del mese. I bucket si chiamano "Necessità", "Desideri" e "Risparmio" ovunque compaiano. Gli importi negativi usano il segno meno tipografico (−, U+2212).

#### Scenario: Mese di default
- **WHEN** l'utente apre l'app
- **THEN** vede il mese corrente

#### Scenario: Cambio mese
- **WHEN** l'utente usa le frecce, sceglie un mese con il dialog "Vai al mese" o fa uno swipe
- **THEN** la schermata mostra i dati del mese scelto, senza limiti sul passato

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
- **WHEN** l'utente fa uno swipe a sinistra da novembre 2026 e, mentre il contenuto sta ancora scorrendo, tocca la freccia del mese precedente
- **THEN** valgono entrambi i gesti: lo swipe porta a dicembre e la freccia torna indietro di un mese, quindi la schermata mostra novembre 2026
- **AND** la freccia non viene mai annullata dallo swipe in corso

#### Scenario: Secondo swipe durante lo scorrimento
- **WHEN** l'utente fa uno swipe a sinistra da novembre 2026 e, mentre il contenuto sta ancora scorrendo, ne fa un altro
- **THEN** il secondo swipe è ignorato e la schermata mostra dicembre 2026

#### Scenario: Swipe solo con il dito
- **WHEN** l'utente trascina con il mouse
- **THEN** il mese non cambia: il trascinamento del mouse serve a selezionare il testo. Le frecce restano l'alternativa a un solo tocco per tutti (WCAG 2.5.1)

#### Scenario: Ritorno al mese corrente
- **WHEN** il mese mostrato non è quello corrente
- **THEN** accanto alle frecce compare il pulsante "Mese corrente", che riporta al mese corrente. Il testo è corto perché stia sulla stessa riga delle frecce, e lo screen reader legge lo stesso testo

#### Scenario: Barre al posto del waffle
- **WHEN** il mese ha entrate
- **THEN** sopra le tab ci sono la riga delle Entrate e le tre barre dei bucket, senza griglia di caselle né tacche

### Requirement: Testi di stato dei bucket di spesa
Il sistema SHALL mostrare a destra del nome di Necessità e Desideri "Restano Z", con Z il minore tra obiettivo − speso e entrate − tutte le spese, mai sotto zero. Se lo speso supera l'obiettivo, al suo posto mostra l'icona di avviso e "Sforato di Z", con Z = speso − obiettivo. L'obiettivo è percentuale × entrate. Sotto il testo di stato, in testo secondario, c'è "speso / obiettivo". I testi sono gli stessi a mese aperto e a mese chiuso.

#### Scenario: Entro l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 100 € di spese Necessità, 100 € di spese Desideri e percentuali 50 / 30 / 20
- **THEN** Necessità dice "Restano 400,00 €" e sotto "100,00 € / 500,00 €"
- **AND** Desideri dice "Restano 200,00 €" e sotto "100,00 € / 300,00 €"

#### Scenario: Restano limitati dai soldi rimasti
- **WHEN** il mese ha 1.000 € di entrate, 900 € di spese Necessità, nessuna spesa Desideri e percentuali 50 / 30 / 20
- **THEN** Desideri dice "Restano 100,00 €" e non 300,00 €, perché restano 100 € di entrate

#### Scenario: Oltre l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate e 900 € di spese Necessità, con Necessità al 50%
- **THEN** Necessità ha l'icona di avviso e "Sforato di 400,00 €", e sotto "900,00 € / 500,00 €"

#### Scenario: Speso uguale all'obiettivo
- **WHEN** le spese Necessità sono uguali al suo obiettivo
- **THEN** Necessità dice "Restano 0,00 €", senza icona di avviso, e la barra non è rossa

#### Scenario: Mese chiuso
- **WHEN** un mese chiuso ha 1.000 € di entrate e 100 € di spese Necessità al 50%
- **THEN** Necessità dice "Restano 400,00 €", come a mese aperto

### Requirement: Avviso delle spese oltre le entrate
Il sistema SHALL mostrare, quando le spese superano le entrate, l'icona di avviso e "Hai speso Z più delle entrate" sotto l'importo delle Entrate, nel colore del testo principale, con Z = spese − entrate. Z è lo stesso valore, cambiato di segno, del Risparmio negativo.

#### Scenario: Spese oltre le entrate
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese Necessità e 800 € di spese Desideri
- **THEN** sotto "1.000,00 €" delle Entrate ci sono l'icona di avviso e "Hai speso 600,00 € più delle entrate"
- **AND** la riga del Risparmio dice "−600,00 € / 200,00 €"

#### Scenario: Spese entro le entrate
- **WHEN** le spese del mese non superano le entrate
- **THEN** sotto le Entrate non c'è nessun avviso

### Requirement: Scala e riquadro delle barre
Il sistema SHALL disegnare tutte le barre su una sola scala: il 100% della larghezza vale le entrate del mese. Ogni bucket ha un riquadro con il bordo, largo quanto il suo obiettivo e allineato a sinistra. La barra parte da sinistra ed è larga quanto il suo importo. Una barra oltre le entrate si ferma al 100% e sfuma a destra. Non ci sono tacche.

#### Scenario: Sotto l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 100 € di spese Necessità e percentuali 50 / 30 / 20
- **THEN** il riquadro di Necessità è largo il 50% e la sua barra il 10%, ed entrambi partono da sinistra

#### Scenario: Risparmio oltre l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, nessuna spesa e Risparmio al 20%
- **THEN** il riquadro del Risparmio è largo il 20% e la barra il 100%, oltre il riquadro, senza sfumatura

#### Scenario: Stessa scala per tutte le barre
- **WHEN** il mese ha 300 € di spese Necessità e 300 € di spese Desideri
- **THEN** le due barre hanno la stessa lunghezza

#### Scenario: Barra oltre le entrate
- **WHEN** il mese ha 1.000 € di entrate e 1.200 € di spese Necessità
- **THEN** la barra di Necessità è larga il 100% e sfuma verso l'estremità destra

#### Scenario: Barra uguale alle entrate
- **WHEN** il mese ha 1.000 € di entrate e 1.000 € di spese Necessità
- **THEN** la barra di Necessità è larga il 100%, senza sfumatura

#### Scenario: Obiettivo allo 0%
- **WHEN** le percentuali sono 70 / 0 / 30 e il mese non ha spese Desideri
- **THEN** la riga Desideri ha il nome, "Restano 0,00 €" e "0,00 € / 0,00 €", con un riquadro di larghezza zero

### Requirement: Righe dei bucket
Il sistema SHALL mostrare in ogni riga di bucket il nome a sinistra, senza percentuale, e a destra il testo di stato con sotto, in testo secondario, "speso / obiettivo" (per il Risparmio "risparmio / obiettivo"). Sotto c'è la barra con il suo riquadro. La riga delle Entrate ha il nome e l'importo, senza barra.

#### Scenario: Riga di un bucket
- **WHEN** il mese ha 1.000 € di entrate e 100 € di spese Desideri al 30%
- **THEN** la riga Desideri ha a sinistra "Desideri", a destra "Restano 200,00 €" e sotto "100,00 € / 300,00 €", e sotto la barra
- **AND** non compare "30%"

### Requirement: Testi di stato del Risparmio
Il sistema SHALL calcolare il Risparmio come entrate − spese Necessità − spese Desideri, anche negativo. Sopra l'obiettivo mostra "+Z sull'obiettivo", con Z = risparmio − obiettivo. Uguale all'obiettivo mostra "Obiettivo raggiunto". Sotto l'obiettivo, anche negativo, mostra l'icona di avviso e "Mancano Z", con Z = obiettivo − risparmio. I testi sono gli stessi a mese aperto e a mese chiuso.

#### Scenario: Sopra l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 100 € di spese Necessità, 100 € di spese Desideri e Risparmio al 20%
- **THEN** il Risparmio dice "+600,00 € sull'obiettivo" e sotto "800,00 € / 200,00 €"

#### Scenario: Inizio mese
- **WHEN** il mese corrente ha 1.000 € di entrate e nessuna spesa, con Risparmio al 20%
- **THEN** il Risparmio dice "+800,00 € sull'obiettivo", anche se il mese non è finito

#### Scenario: Obiettivo raggiunto
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese e Risparmio al 20%
- **THEN** il Risparmio dice "Obiettivo raggiunto", senza icona di avviso

#### Scenario: Sotto l'obiettivo
- **WHEN** il mese ha 1.000 € di entrate, 900 € di spese Necessità e Risparmio al 20%
- **THEN** il Risparmio ha l'icona di avviso e "Mancano 100,00 €", e sotto "100,00 € / 200,00 €"
- **AND** la barra del Risparmio è rossa a righe diagonali

#### Scenario: Risparmio negativo
- **WHEN** il mese ha 1.000 € di entrate, 800 € di spese Necessità, 800 € di spese Desideri e Risparmio al 20%
- **THEN** il Risparmio ha l'icona di avviso e "Mancano 800,00 €", e sotto "−600,00 € / 200,00 €"
- **AND** il riquadro del Risparmio è vuoto, con il bordo rosso

### Requirement: Colori delle barre
Il sistema SHALL colorare le barre con token del tema, non con valori nel componente. Riempimento normale `#B07C52` per i tre bucket. Bordo del riquadro `#857768`. Una barra in stato negativo (bucket oltre l'obiettivo, Risparmio positivo sotto l'obiettivo) è tutta a righe diagonali nel rosso Errore `#991B1B`, anche dentro il riquadro. Il Risparmio sotto l'obiettivo, a zero o negativo, non ha barra: il suo riquadro ha il bordo rosso continuo.

#### Scenario: Bucket entro l'obiettivo
- **WHEN** Necessità e Desideri sono entro l'obiettivo e il Risparmio è sopra
- **THEN** le tre barre sono `#B07C52` e i riquadri hanno il bordo `#857768`

#### Scenario: Bucket oltre l'obiettivo
- **WHEN** Necessità supera l'obiettivo
- **THEN** tutta la barra di Necessità, anche la parte dentro il riquadro, è a righe diagonali rosse

#### Scenario: Bordo del riquadro sopra la barra
- **WHEN** la barra del Risparmio esce dal riquadro
- **THEN** il bordo del riquadro resta visibile sopra la barra

### Requirement: Barre accessibili
Il sistema SHALL rendere le barre leggibili senza vedere i colori e con lo screen reader. Lo stato non dipende mai dal solo colore: righe diagonali o bordo rosso, icona di avviso e testo. Barre, riquadri e testi visibili di ogni riga di bucket sono nascosti alle tecnologie assistive; lo screen reader legge una sola frase per riga. Righe e barre non reagiscono al tocco.

#### Scenario: Lettura di un bucket oltre l'obiettivo
- **WHEN** lo screen reader raggiunge Necessità con 900 € spesi su un obiettivo di 500 €
- **THEN** legge una sola frase: "Necessità, 900,00 € su 500,00 €, sforato di 400,00 €"

#### Scenario: Lettura del Risparmio
- **WHEN** lo screen reader raggiunge il Risparmio con 800 € su un obiettivo di 200 €
- **THEN** legge una sola frase: "Risparmio, 800,00 € su 200,00 €, +600,00 € sull'obiettivo"

#### Scenario: Lettura senza entrate
- **WHEN** il mese non ha entrate e lo screen reader raggiunge Necessità con 100 € spesi e poi il Risparmio
- **THEN** legge "Necessità, 100,00 €" e "Risparmio, non calcolabile"

#### Scenario: Stato senza colori
- **WHEN** le barre sono viste in scala di grigi
- **THEN** una barra oltre l'obiettivo si riconosce dalle righe diagonali, e lo stato è scritto nel testo con l'icona di avviso

#### Scenario: Tocco su una barra
- **WHEN** l'utente tocca una barra o il nome di un bucket
- **THEN** non succede nulla: righe e barre non sono controlli e non ricevono il focus

#### Scenario: Barre strette o con il carattere ingrandito
- **WHEN** la larghezza è 320 px o il carattere è al 200%
- **THEN** non c'è scorrimento orizzontale e nomi e testi vanno a capo senza sovrapporsi
