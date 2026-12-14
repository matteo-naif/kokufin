# monthly-overview Specification

## Purpose

Mostra il riepilogo di un mese: le entrate, le barre dei bucket con il confronto con l'ideale e l'elenco dei movimenti, con il passaggio da un mese all'altro.

## Requirements

### Requirement: Viste del mese
Il sistema SHALL mostrare sotto il waffle due tab: "Movimenti", con l'elenco movimenti, e "Categorie", con la ripartizione per categoria (`specs/category-breakdown`). Il waffle resta fuori dalle tab ed è sempre visibile: dice quanto si può ancora spendere, e serve anche guardando le categorie, per capire dove intervenire. Le tab separano due letture dello stesso dettaglio, in ordine di tempo o per categoria, come vuole Material. "Movimenti" è la tab di partenza. Il mese selezionato è lo stesso per entrambe. Scorrendo la pagina la riga delle tab resta fissa in alto (sticky), così con un elenco lungo si cambia vista senza tornare su. In Material lo swipe orizzontale sul contenuto passa da una tab all'altra; qui cambia mese, perché il mese è la navigazione più usata e le tab sono solo due, a un tocco di distanza.

#### Scenario: Cambio tab
- **WHEN** l'utente passa da "Movimenti" a "Categorie"
- **THEN** la vista mostra la ripartizione dello stesso mese, e intestazione, waffle e "+" restano visibili

#### Scenario: Tab fisse in alto
- **WHEN** l'utente scorre un elenco più lungo dello schermo
- **THEN** la riga delle tab resta visibile in cima allo schermo

#### Scenario: Tab da tastiera
- **WHEN** il focus è su un tab e l'utente preme freccia destra o sinistra
- **THEN** si attiva il tab successivo o precedente, secondo il pattern ARIA dei tab

### Requirement: Elenco movimenti
Il sistema SHALL mostrare nella tab "Movimenti" l'elenco dei movimenti del mese, dal più recente, raggruppati per giorno. Ogni giorno ha un'intestazione con giorno della settimana e numero (per esempio "Martedì 3"), senza mese né anno: il mese è già nel titolo. Ogni riga mostra a sinistra l'icona della categoria, poi la categoria, la descrizione se c'è, l'importo e una freccia che dice che la riga si apre. La descrizione è in corpo più piccolo e si ferma a due righe: intera si legge nella modifica. L'importo delle entrate è verde con il segno "+"; quello delle uscite ha il colore del testo con il segno meno tipografico (−, U+2212), senza rosso, perché una spesa non è un avviso.

#### Scenario: Ordine dell'elenco
- **WHEN** il mese ha più movimenti
- **THEN** l'elenco le mostra dalla più recente alla meno recente

#### Scenario: Movimenti dello stesso giorno
- **WHEN** più movimenti hanno la stessa data
- **THEN** compaiono sotto una sola intestazione del giorno, dall'ultima inserita

#### Scenario: Entrate e uscite
- **WHEN** il mese ha entrate e uscite
- **THEN** l'importo delle entrate è verde con "+" e quello delle uscite ha il colore del testo con "−"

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
- **THEN** ogni riga ha a sinistra, prima del nome, l'icona della propria categoria, diversa per le due righe
- **AND** l'icona è decorativa: lo screen reader legge solo categoria, descrizione e importo

### Requirement: Separatore delle migliaia
Il sistema SHALL scrivere ogni importo in euro con il punto come separatore delle migliaia e la virgola per i decimali, da 1.000 € in su, in tutta l'app: elenco movimenti, intestazione del waffle, intestazioni e testi di stato delle zone, sezione "Oltre le entrate" e vista Categorie.

#### Scenario: Importo di quattro cifre
- **WHEN** un movimento vale 1234,50 €
- **THEN** l'elenco mostra "1.234,50 €"

#### Scenario: Importo sotto mille
- **WHEN** un movimento vale 999,99 €
- **THEN** l'elenco mostra "999,99 €", senza separatore

#### Scenario: Importo negativo
- **WHEN** nel mese corrente le spese superano le entrate di 1500 €
- **THEN** l'intestazione della zona Risparmio dice "Rimasto finora −1.500,00 €", con il segno meno tipografico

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

### Requirement: Riepilogo del mese con il waffle
Il sistema SHALL mostrare, per il mese selezionato, la regola delle tre zone in un'unica figura, il waffle, al posto delle tre barre dei bucket. Non ci sono altre visualizzazioni della regola nel dettaglio del mese. I bucket si chiamano "Necessità", "Desideri" e "Risparmio" ovunque compaiano. Gli importi negativi usano il segno meno tipografico (−, U+2212).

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

#### Scenario: Waffle al posto delle barre
- **WHEN** il mese ha entrate
- **THEN** sopra le tab c'è il waffle e non ci sono barre dei bucket né tacche

### Requirement: Zone del waffle
Il sistema SHALL mostrare una griglia dle 100 caselle, che valgono insieme le entrate del mese: 1 casella = entrate ÷ 100. La griglia ha tre zone, in ordine Necessità, Desideri, Risparmio, ognuna di tante caselle quanto vale la sua percentuale delle impostazioni. Le caselle sono rettangoli larghi il doppio della loro altezza. Ogni zona comincia su una riga nuova di 10 caselle e ha un'intestazione con nome · percentuale e un importo. Sopra la griglia ci sono le entrate e "1 casella = X €".

#### Scenario: Inizio mese
- **WHEN** il mese corrente ha 2.000 € di entrate, nessuna spesa e percentuali 50 / 30 / 20
- **THEN** sopra la griglia ci sono "Entrate 2.000,00 €" e "1 casella = 20,00 €"
- **AND** le zone sono Necessità (righe 1–5), Desideri (righe 6–8) e Risparmio (righe 9–10), e insieme formano una griglia 10×10
- **AND** tutte le 100 caselle sono vuote, color crema con il bordo, e ognuna è larga il doppio della sua altezza
- **AND** le intestazioni sono "Necessità · 50%" con "0,00 € / 1.000,00 €", "Desideri · 30%" con "0,00 € / 600,00 €" e "Risparmio · 20%" con "Rimasto finora 2.000,00 €"
- **AND** sotto le zone ci sono "Restano 1.000,00 €", "Restano 600,00 €" e "Zona risparmio intatta"

#### Scenario: Percentuali non multiple di 10
- **WHEN** le percentuali sono 35 / 25 / 40
- **THEN** Necessità ha 35 caselle su 4 righe, l'ultima con 5 caselle; Desideri comincia su una riga nuova con 25 caselle; Risparmio comincia su una riga nuova con 40 caselle

#### Scenario: Zona allo 0%
- **WHEN** le percentuali sono 70 / 0 / 30
- **THEN** la zona Desideri non ha caselle, ma mostra intestazione "Desideri · 0%" e testo di stato

### Requirement: Riempimento delle caselle
Il sistema SHALL riempire le caselle in proporzione esatta alla spesa, senza arrotondare: una zona occupa tante caselle quanto vale spesa ÷ valore di una casella, a partire dalla sua prima casella. L'ultima casella di una zona si riempie da sinistra per la parte frazionaria. Le caselle non spese sono il rimasto: 100 − caselle spese. Gli importi in euro scritti vengono sempre dai movimenti, mai dal numero di caselle.

#### Scenario: Spesa minore di una casella
- **WHEN** il mese ha 2.000 € di entrate e una sola spesa Necessità di 5 €
- **THEN** la prima casella di Necessità è piena da sinistra per un quarto della sua larghezza e le altre 99 sono vuote
- **AND** l'intestazione di Necessità dice "5,00 € / 1.000,00 €"

#### Scenario: Importi dai dati
- **WHEN** il mese ha 3.000 € di entrate e 333,33 € di spese Desideri
- **THEN** Desideri occupa 11 caselle piene e la dodicesima piena per l'11,1%
- **AND** l'intestazione di Desideri dice "333,33 € / 900,00 €", non un importo ricavato dalle caselle

#### Scenario: Partenza delle zone
- **WHEN** il mese ha spese Necessità e Desideri entro i budget, con percentuali 50 / 30 / 20
- **THEN** Necessità si riempie dalla casella 1 e Desideri dalla casella 51

### Requirement: Sforamento a cascata
Il sistema SHALL mettere le caselle di una zona oltre il suo budget nelle prime caselle con spazio libero delle zone successive, mai di quelle precedenti, prima lo sforamento di Necessità e poi quello di Desideri. Solo quando le zone successive sono piene, le caselle rimaste prendono le prime caselle con spazio libero dall'inizio della griglia. Le caselle dello sforamento sono a righe diagonali, nel colore della zona e in crema.

#### Scenario: Sforamento di Necessità fino al Risparmio
- **WHEN** il mese ha 2.000 € di entrate, 1.300 € di spese Necessità, 500 € di spese Desideri e percentuali 50 / 30 / 20
- **THEN** Necessità riempie le caselle 1–50, Desideri le caselle 51–75, e le 15 caselle in più di Necessità occupano le caselle 76–90 a righe diagonali
- **AND** le caselle 91–100 restano vuote
- **AND** sotto Necessità c'è l'icona di avviso con "300,00 € oltre il 50%"
- **AND** sotto Desideri c'è "Restano 100,00 €"
- **AND** la zona Risparmio dice "Rimasto finora 200,00 €" e "Zona risparmio intaccata di 200,00 €"

#### Scenario: Sforamento di Necessità e Desideri
- **WHEN** il mese ha 2.000 € di entrate, 1.100 € di spese Necessità, 700 € di spese Desideri e percentuali 50 / 30 / 20
- **THEN** le 5 caselle in più di Necessità occupano le caselle 81–85 e le 5 in più di Desideri le caselle 86–90, tutte a righe diagonali

#### Scenario: Ritorno all'inizio della griglia
- **WHEN** il mese ha 2.000 € di entrate, 200 € di spese Necessità, 1.700 € di spese Desideri e percentuali 50 / 30 / 20
- **THEN** Desideri riempie le caselle 51–80; delle 55 caselle in più, 20 occupano le caselle 81–100 e 35 le caselle 11–45, tutte a righe diagonali
- **AND** le caselle 46–50 restano vuote
- **AND** sotto Desideri c'è l'icona di avviso con "1.100,00 € oltre il 30%"

#### Scenario: Zona al limite
- **WHEN** le spese Necessità sono uguali al budget della zona
- **THEN** la zona è piena, senza caselle a righe diagonali, e sotto c'è "Restano 0,00 €" senza icona

### Requirement: Testi di stato di Necessità e Desideri
Il sistema SHALL mostrare sotto Necessità e Desideri "Restano X €", con X il minore tra budget della zona − speso e entrate − tutte le spese, mai sotto zero. Se lo speso supera il budget, al suo posto mostra l'icona di avviso e "X € oltre il P%", con X = speso − budget e P la percentuale della zona. Il budget è percentuale × entrate.

#### Scenario: Restano limitati dai soldi rimasti
- **WHEN** il mese ha 1.000 € di entrate, 850 € di spese Necessità, nessuna spesa Desideri e percentuali 50 / 30 / 20
- **THEN** sotto Desideri c'è "Restano 150,00 €" e non 300,00 €, perché restano 150 € di entrate

#### Scenario: Zona oltre il budget
- **WHEN** il mese ha 2.000 € di entrate e 1.100 € di spese Necessità, con Necessità al 50%
- **THEN** sotto Necessità ci sono l'icona di avviso e "100,00 € oltre il 50%"

### Requirement: Spese oltre le entrate
Il sistema SHALL mostrare, quando le spese superano le entrate, la sezione "Oltre le entrate" sotto la griglia. Ha una casella rossa per ogni casella di spesa oltre il 100°, fino a 10 (una riga), con l'ultima riempita da sinistra per la parte frazionaria. Ha sempre il testo "+X € oltre le entrate", con X = spese − entrate. Oltre le 10 caselle la riga resta piena.

#### Scenario: Oltre le entrate entro una riga
- **WHEN** il mese ha 2.000 € di entrate, 1.500 € di spese Necessità e 600 € di spese Desideri
- **THEN** la griglia è piena e sotto c'è la sezione "Oltre le entrate" con 5 caselle rosse e il testo "+100,00 € oltre le entrate"
- **AND** la zona Risparmio dice "Rimasto finora −100,00 €"

#### Scenario: Oltre le entrate per più di una riga
- **WHEN** il mese ha 2.000 € di entrate, 1.800 € di spese Necessità e 600 € di spese Desideri
- **THEN** la sezione "Oltre le entrate" ha una riga piena di 10 caselle rosse e il testo "+400,00 € oltre le entrate"

#### Scenario: Spese entro le entrate
- **WHEN** le spese del mese non superano le entrate
- **THEN** la sezione "Oltre le entrate" non compare

### Requirement: Zona Risparmio nel mese aperto
Il sistema SHALL mostrare, nel mese aperto, l'intestazione "Rimasto finora X €" con X = entrate − tutte le spese, anche negativo. Sotto c'è "Zona risparmio intatta" se le spese non superano i budget di Necessità e Desideri insieme. Altrimenti c'è "Zona risparmio intaccata di X €", con X = spese − i due budget, al massimo il budget del Risparmio.

#### Scenario: Zona intatta
- **WHEN** il mese corrente ha 2.000 € di entrate e 1.500 € di spese, con percentuali 50 / 30 / 20
- **THEN** la zona Risparmio dice "Rimasto finora 500,00 €" e "Zona risparmio intatta"

#### Scenario: Zona intaccata oltre le entrate
- **WHEN** il mese corrente ha 2.000 € di entrate e 2.400 € di spese, con percentuali 50 / 30 / 20
- **THEN** la zona Risparmio dice "Rimasto finora −400,00 €" e "Zona risparmio intaccata di 400,00 €"

### Requirement: Mese chiuso
Il sistema SHALL considerare chiuso un mese dal giorno dopo il suo ultimo giorno, senza azioni dell'utente. Il mese corrente e i mesi futuri sono aperti. Un movimento salvato dopo la chiusura aggiorna il mese.

#### Scenario: Ultimo giorno del mese
- **WHEN** oggi è il 31 dicembre 2026
- **THEN** dicembre 2026 è ancora aperto e la zona Risparmio dice "Rimasto finora"

#### Scenario: Movimento aggiunto dopo la chiusura
- **WHEN** l'utente salva una spesa di 50 € datata in novembre 2026, che è chiuso
- **THEN** il waffle e i testi di novembre includono la spesa
- **AND** compare l'avviso "Mese aggiornato" descritto in `specs/transactions`

### Requirement: Zona Risparmio nel mese chiuso
Il sistema SHALL mostrare, nel mese chiuso, l'intestazione "Risparmio X €", con X = entrate − tutte le spese: tutto il crema, anche in Necessità e Desideri, è risparmio. Sotto dice "P% delle entrate, obiettivo raggiunto" se il risparmio è almeno la percentuale della zona, altrimenti "P% delle entrate, sotto il Q%", con Q la percentuale della zona. P è troncata all'intero.

#### Scenario: Mese chiuso in regola
- **WHEN** oggi è il 14 dicembre 2026 e novembre 2026 ha 2.000 € di entrate, 900 € di spese Necessità, 500 € di spese Desideri e Risparmio al 20%
- **THEN** la zona Risparmio di novembre dice "Risparmio 600,00 €" e "30% delle entrate, obiettivo raggiunto"

#### Scenario: Mese chiuso sotto l'obiettivo
- **WHEN** un mese chiuso ha 2.000 € di entrate, 1.604 € di spese e Risparmio al 20%
- **THEN** la zona Risparmio dice "Risparmio 396,00 €" e "19% delle entrate, sotto il 20%"

### Requirement: Mese senza entrate
Il sistema SHALL mostrare, quando le entrate del mese sono zero, la griglia dle 100 caselle vuota con il bordo tratteggiato, senza intestazioni di zona né testi di stato, e sotto il testo "Spese registrate: X €. Aggiungi le entrate del mese per vedere la divisione." con il pulsante "Aggiungi entrata". Non usa stime dai mesi precedenti.

#### Scenario: Stipendio non ancora inserito
- **WHEN** il mese ha 120 € di spese e nessuna entrata
- **THEN** la griglia è vuota a bordo tratteggiato con il testo "Spese registrate: 120,00 €. Aggiungi le entrate del mese per vedere la divisione."
- **AND** non compaiono "1 casella = X €" né la sezione "Oltre le entrate"

#### Scenario: Pulsante Aggiungi entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il tipo "Entrata" già scelto

### Requirement: Aggiornamento delle entrate
Il sistema SHALL ricalcolare valore della casella e griglia ogni volta che cambiano le entrate del mese, comprese le entrate di categoria Rimborsi. Il passaggio delle caselle dal vecchio al nuovo riempimento è una transizione breve; con la riduzione delle animazioni attiva il cambio è immediato.

#### Scenario: Entrata extra a metà mese
- **WHEN** il mese ha 2.000 € di entrate e 500 € di spese Necessità, e l'utente aggiunge un'entrata di 500 €
- **THEN** il waffle dice "Entrate 2.500,00 €" e "1 casella = 25,00 €", e Necessità passa da 25 a 20 caselle con una transizione breve
- **AND** il budget di Necessità diventa 1.250,00 €

#### Scenario: Rimborso
- **WHEN** il mese ha 2.000 € di entrate e l'utente registra un'entrata di 50 € con categoria "Rimborsi"
- **THEN** le entrate diventano 2.050,00 € e la casella vale 20,50 €; le spese restano quelle di prima

#### Scenario: Riduzione delle animazioni
- **WHEN** la riduzione delle animazioni è attiva e cambiano le entrate
- **THEN** la griglia passa al nuovo riempimento senza transizione

### Requirement: Colori del waffle
Il sistema SHALL colorare il waffle con token del tema, non con valori nel componente. Tema chiaro: Necessità `#5C3A21`, Desideri `#B07C52`, caselle vuote `#F3EDE4` con bordo `#B07C52` al 50%. Tema scuro: Necessità `#F3EDE4`, Desideri `#B07C52`, caselle vuote con il solo bordo. Le righe diagonali alternano il colore della zona a crema (sfondo nel tema scuro). Le caselle oltre le entrate usano il rosso Errore del design system.

#### Scenario: Tema chiaro
- **WHEN** il waffle è mostrato nel tema chiaro con spese in tutte e due le zone e uno sforamento di Necessità
- **THEN** le caselle di Necessità sono `#5C3A21`, quelle di Desideri `#B07C52`, quelle vuote `#F3EDE4` con bordo, e lo sforamento è a righe `#5C3A21` e `#F3EDE4`

#### Scenario: Tema scuro
- **WHEN** il waffle è mostrato nel tema scuro con spese in tutte e due le zone e uno sforamento di Necessità
- **THEN** le caselle di Necessità sono `#F3EDE4`, quelle di Desideri `#B07C52`, quelle vuote hanno solo il contorno, e lo sforamento è a righe `#F3EDE4` e colore dello sfondo, distinguibili dalle caselle piene

#### Scenario: Spazio tra le caselle
- **WHEN** il waffle è mostrato in qualunque tema
- **THEN** tra una casella e l'altra c'è uno spazio visibile, così due caselle di zone diverse (2,8:1 tra `#5C3A21` e `#B07C52`) restano distinte

### Requirement: Waffle accessibile
Il sistema SHALL rendere il waffle leggibile senza vedere i colori e con lo screen reader. Lo stato non dipende mai dal solo colore: righe diagonali per lo sforamento, icona di avviso e testo. Lo screen reader legge una frase per zona e una per "Oltre le entrate", non le singole caselle, che sono nascoste alle tecnologie assistive. Zone e caselle non reagiscono al tocco.

#### Scenario: Lettura di una zona
- **WHEN** lo screen reader raggiunge la zona Necessità con 1.100 € spesi su 1.000 € di budget al 50%
- **THEN** legge una sola frase: "Necessità, 1.100,00 € su 1.000,00 €, 100,00 € oltre il 50%"
- **AND** non legge le caselle

#### Scenario: Sforamento senza colori
- **WHEN** il waffle è visto in scala di grigi
- **THEN** le caselle dello sforamento si riconoscono dalle righe diagonali, e lo sforamento è scritto nel testo con l'icona di avviso

#### Scenario: Tocco su una zona
- **WHEN** l'utente tocca una casella o l'intestazione di una zona
- **THEN** non succede nulla: zone e caselle non sono controlli e non ricevono il focus

#### Scenario: Waffle stretto o con il carattere ingrandito
- **WHEN** la larghezza è 320 px o il carattere è al 200%
- **THEN** la griglia resta di 10 colonne senza scorrimento orizzontale e intestazioni e testi vanno a capo senza sovrapporsi
