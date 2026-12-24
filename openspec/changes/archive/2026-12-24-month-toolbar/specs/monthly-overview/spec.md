# Spec Delta

## MODIFIED Requirements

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
- **THEN** il dialog ha il nome "Vai al mese"; ogni mese ha il nome completo con l'anno, per esempio "Marzo 2025", e il mese mostrato è segnalato come corrente; le frecce dell'anno hanno un nome con il verbo, per esempio "Mostra il 2025"; il cambio di anno viene annunciato

#### Scenario: Dialog con il carattere ingrandito
- **WHEN** la dimensione del carattere è al 200% o la larghezza è 320 px
- **THEN** il dialog resta leggibile senza scorrimento orizzontale e ogni mese e freccia ha un'area di tocco di almeno 44 × 44 px

#### Scenario: Titolo per lo screen reader
- **WHEN** lo screen reader raggiunge il titolo e poi il pulsante del calendario, con novembre 2026 mostrato
- **THEN** legge "Novembre 2026" come titolo di primo livello e "Novembre 2026, scegli il mese" come pulsante

#### Scenario: Controlli del mese in gruppo
- **WHEN** l'utente percorre la schermata con lo screen reader o con il Tab
- **THEN** incontra il titolo, le impostazioni, il riepilogo, le tab e l'elenco, poi i controlli del mese riuniti nel gruppo di navigazione "Mese", infine il "+"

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
