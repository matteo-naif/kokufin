# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
