# monthly-overview Specification

## Purpose

Mostra il riepilogo di un mese: le entrate, le barre dei bucket con il confronto con l'ideale e l'elenco dei movimenti, con il passaggio da un mese all'altro.

## Requirements

### Requirement: Riepilogo del mese
Il sistema SHALL mostrare, per il mese selezionato, una riga con le entrate del mese e sotto tre barre: Essenziali, Piacere e Risparmi. La riga delle entrate ha lo stile dei titoli dei bucket (nome a sinistra, importo a destra), senza barra: dice quanto vale il 100% delle barre. Accanto al nome di ogni bucket, sulla stessa riga, c'è l'importo del mese, come il totale accanto al titolo nella vista "Categorie": lo speso per Essenziali e Piacere, il risparmio per Risparmi, cioè entrate − spese Essenziali − spese Piacere. Le tre barre hanno una sola scala: il 100% della larghezza sono le entrate del mese. Ogni barra ha una tacca nel punto della percentuale delle impostazioni. Sotto le barre di Essenziali e Piacere una riga dice quanto si può ancora spendere, che si è raggiunto il limite, che le entrate sono finite, o quanto si è speso in più; solo quest'ultimo caso ha l'icona di avviso. Quanto si può ancora spendere è il minore tra il budget rimasto nel bucket (ideale − speso) e i soldi rimasti nel mese (entrate − tutte le spese): il testo non dà un permesso che le entrate non coprono. Sotto la barra Risparmi non c'è nessuna riga: il risparmio non è un obiettivo, e quanto manca alla percentuale è già la somma delle righe sopra. Nei titoli Essenziali e Piacere si chiamano "Spese essenziali" e "Spese di piacere", con la stessa parola "spesa" usata nel resto dell'app; il nome vale ovunque compaia il bucket. Gli importi negativi usano il segno meno tipografico (−, U+2212), come l'elenco movimenti.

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

#### Scenario: Bucket entro l'ideale
- **WHEN** lo speso di Essenziali è 200 € e l'ideale 300 €
- **THEN** accanto a "Spese essenziali" c'è "200,00 €" e sotto la barra "Puoi spendere ancora 100,00 €", senza icona

#### Scenario: Bucket al limite
- **WHEN** lo speso di Essenziali o Piacere è uguale all'ideale
- **THEN** sotto la barra c'è "Hai raggiunto il limite", senza icona

#### Scenario: Bucket oltre l'ideale
- **WHEN** lo speso di Essenziali o Piacere supera l'ideale, per esempio 350 € spesi con ideale 300 €
- **THEN** accanto al nome del bucket c'è "350,00 €" e sotto la barra "Hai speso 50,00 € in più" con l'icona di avviso

#### Scenario: Risparmio calcolato
- **WHEN** il mese ha 1800 € di entrate, 200 € di spese Essenziali e 23 € di spese Piacere
- **THEN** accanto a "Risparmi" c'è "1.577,00 €", e sotto la barra non c'è nessuna riga

#### Scenario: Entrate del mese
- **WHEN** il mese ha 1000 € di entrate
- **THEN** sopra le barre c'è la riga "Entrate" con "1.000,00 €" a destra

#### Scenario: Residuo limitato dai soldi rimasti
- **WHEN** il mese ha 1000 € di entrate, 850 € di spese Essenziali, 0 € di spese Piacere e ideale Piacere al 20%
- **THEN** sotto la barra Piacere c'è "Puoi spendere ancora 150,00 €" e non 200,00 €, perché restano 150 € di entrate

#### Scenario: Entrate finite
- **WHEN** il mese ha 100 € di entrate e 100 € di spese Essenziali, e Piacere ha ancora budget
- **THEN** sotto la barra Piacere c'è "Le entrate del mese sono finite", senza icona

#### Scenario: Risparmio negativo
- **WHEN** le spese Essenziali e Piacere superano le entrate del mese
- **THEN** accanto a "Risparmi" il risparmio è scritto con il segno meno tipografico (per esempio "−20,00 €") e la barra è vuota

#### Scenario: Scala delle barre sulle entrate
- **WHEN** il mese ha 1000 € di entrate, 250 € di spese Essenziali e percentuali 30 / 20 / 50
- **THEN** la barra Essenziali occupa il 25% della larghezza, con la tacca dell'ideale al 30%; la tacca di Piacere è al 20%; la barra Risparmi occupa il 75%, con la tacca al 50%

#### Scenario: Spese oltre le entrate
- **WHEN** lo speso di un bucket supera le entrate del mese
- **THEN** la sua barra occupa tutta la larghezza e non va oltre; lo sforamento è scritto nel testo

#### Scenario: Mese senza entrate
- **WHEN** il mese ha entrate pari a zero, con o senza spese
- **THEN** al posto delle tre barre la schermata mostra solo l'invito "Aggiungi le entrate del mese per vedere quanto puoi spendere."; le spese restano visibili nell'elenco movimenti e nella vista "Categorie"

### Requirement: Viste del mese
Il sistema SHALL mostrare sotto le barre dei bucket due tab: "Movimenti", con l'elenco movimenti, e "Categorie", con la ripartizione per categoria (`specs/category-breakdown`). Le barre restano fuori dalle tab e sono sempre visibili: dicono quanto si può ancora spendere, e servono anche guardando le categorie, per capire dove intervenire. Le tab separano due letture dello stesso dettaglio, in ordine di tempo o per categoria, come vuole Material. "Movimenti" è la tab di partenza. Il mese selezionato è lo stesso per entrambe. Scorrendo la pagina la riga delle tab resta fissa in alto (sticky), così con un elenco lungo si cambia vista senza tornare su. In Material lo swipe orizzontale sul contenuto passa da una tab all'altra; qui cambia mese, perché il mese è la navigazione più usata e le tab sono solo due, a un tocco di distanza.

#### Scenario: Cambio tab
- **WHEN** l'utente passa da "Movimenti" a "Categorie"
- **THEN** la vista mostra la ripartizione dello stesso mese, e intestazione, barre e "+" restano visibili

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
Il sistema SHALL scrivere ogni importo in euro con il punto come separatore delle migliaia e la virgola per i decimali, da 1.000 € in su, in tutta l'app: elenco movimenti, riga delle entrate, bucket, righe sotto le barre e vista Categorie.

#### Scenario: Importo di quattro cifre
- **WHEN** un movimento vale 1234,50 €
- **THEN** l'elenco mostra "1.234,50 €"

#### Scenario: Importo sotto mille
- **WHEN** un movimento vale 999,99 €
- **THEN** l'elenco mostra "999,99 €", senza separatore

#### Scenario: Importo negativo
- **WHEN** il risparmio del mese è −1500 €
- **THEN** accanto a "Risparmi" c'è "−1.500,00 €", con il segno meno tipografico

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
