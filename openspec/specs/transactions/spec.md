# transactions Specification

## Purpose

Permette di registrare, modificare ed eliminare le entrate e le spese, ognuna con importo, data e categoria. È la base da cui l'app calcola totali e statistiche.

## Requirements

### Requirement: Registrare un movimento
Il sistema SHALL permettere di registrare entrate e spese con importo, descrizione facoltativa, categoria e data, in al massimo tre tocchi dalla schermata del mese.

#### Scenario: Spesa con i valori di default
- **WHEN** l'utente tocca "+", inserisce l'importo e sceglie una categoria
- **THEN** il movimento è salvato con la data di oggi e compare nel mese corrente

#### Scenario: Conferma del salvataggio
- **WHEN** l'utente salva un movimento nuovo o modificato
- **THEN** l'app torna alla schermata del mese e mostra il toast di successo "Movimento salvato", annunciato dallo screen reader

#### Scenario: Importo non valido
- **WHEN** l'importo è vuoto, zero o negativo
- **THEN** il salvataggio è bloccato e il campo mostra un messaggio di errore

#### Scenario: Descrizione facoltativa
- **WHEN** l'utente apre il form di un movimento
- **THEN** il campo sotto l'importo ha l'etichetta "Descrizione (facoltativa)"
- **AND** un movimento senza descrizione si salva lo stesso, e quella di un movimento esistente compare nel campo in modifica

#### Scenario: Punto o virgola nell'importo
- **WHEN** l'utente scrive "12.5" nel campo importo
- **THEN** il campo mostra subito "12,5" e il movimento è salvato con importo 12,50 €
- **AND** con la virgola ("12,5") il risultato è lo stesso

#### Scenario: Entrata
- **WHEN** l'utente imposta il tipo su "Entrata"
- **THEN** l'elenco delle categorie mostra solo quelle delle entrate

#### Scenario: Ordine dei campi
- **WHEN** l'utente apre il form di un movimento
- **THEN** i campi sono, dall'alto: importo, descrizione, tipo, categoria, data
- **AND** la descrizione sta subito dopo l'importo: sono i due dati che si scrivono a tastiera, uno dopo l'altro
- **AND** il tipo sta subito prima della categoria, perché decide quali categorie compaiono e cambiarlo azzera la scelta

#### Scenario: Focus sull'importo
- **WHEN** l'utente apre il form di un nuovo movimento
- **THEN** il focus è già sul campo importo, così può scriverlo senza toccarlo
- **AND** in modifica il focus non si sposta da solo

#### Scenario: Scelta del tipo
- **WHEN** l'utente apre il form di un movimento
- **THEN** il tipo si sceglie con un segmented button a tutta larghezza con i segmenti "Spesa" ed "Entrata", selezionabili con un tocco
- **AND** il segmento scelto ha sfondo primario e un'icona di spunta, così la scelta non dipende solo dal colore

#### Scenario: Scelta della categoria
- **WHEN** l'utente apre il form di un nuovo movimento con tipo "Spesa"
- **THEN** la categoria si sceglie da un menu a tendina con l'etichetta "Categoria", che parte da "Scegli una categoria" e divide le spese in due gruppi con il nome del bucket ("Necessità", "Desideri")
- **AND** ogni voce ha l'icona della categoria prima del nome, è alta almeno 44 px e la voce scelta ha un segno di spunta
- **AND** con TalkBack il campo chiuso è un solo elemento: per arrivare ai campi successivi non si scorrono le categorie una per una
- **AND** con la lista aperta TalkBack legge il nome di ogni gruppo prima delle sue voci, e la scelta chiude la lista e riporta il focus sul campo
- **AND** il tasto Indietro di Android con la lista aperta chiude la lista e resta nel form

#### Scenario: Icona della categoria scelta
- **WHEN** l'utente sceglie la categoria "Ristoranti", o apre in modifica un movimento con quella categoria
- **THEN** l'icona della categoria compare dentro il campo, a sinistra del nome
- **AND** cambiando categoria l'icona cambia, e con "Scegli una categoria" non c'è icona
- **AND** l'icona è decorativa: lo screen reader legge etichetta e categoria scelta

#### Scenario: Scelta della data
- **WHEN** l'utente apre il form di un nuovo movimento il 20 dicembre 2026
- **THEN** il campo con l'etichetta "Data" mostra "20 dicembre 2026" a sinistra e un'icona del calendario in fondo a destra, con altezza, bordo, padding e font del campo "Categoria"
- **AND** con TalkBack il campo chiuso è un solo elemento, letto come "Data" e la data scelta
- **AND** toccando il campo si apre un calendario in italiano, sotto il campo o sopra se sotto non c'è spazio, con la settimana da lunedì, il mese e l'anno in alto, le frecce per il mese precedente e successivo, il giorno scelto evidenziato e i giorni alti e larghi almeno 44 px
- **AND** toccando un giorno il calendario si chiude, il campo mostra la nuova data e il focus torna sul campo
- **AND** con il calendario aperto TalkBack legge ogni giorno con giorno della settimana, numero, mese e anno, e il tasto Indietro di Android chiude il calendario e resta nel form
- **AND** in modifica il calendario si apre sul mese della data del movimento

### Requirement: Modificare ed eliminare
Il sistema SHALL permettere di modificare ed eliminare un movimento dall'elenco del mese.

#### Scenario: Eliminazione
- **WHEN** l'utente elimina un movimento e conferma
- **THEN** il movimento scompare e i totali del mese si aggiornano
- **AND** compare il toast di successo "Movimento eliminato", annunciato dallo screen reader

#### Scenario: Pulsante Elimina riconoscibile come distruttivo
- **WHEN** l'utente apre in modifica un movimento
- **THEN** il pulsante "Elimina" ha bordo e testo nel rosso Errore e un'icona del cestino prima dell'etichetta
- **AND** il pulsante non è pieno, così l'azione principale della schermata resta "Salva"
- **AND** il nome accessibile del pulsante resta "Elimina": l'icona è decorativa

#### Scenario: Conferma dell'eliminazione in rosso
- **WHEN** l'utente tocca "Elimina" e compare la conferma "Eliminare questo movimento?"
- **THEN** il pulsante di conferma "Elimina" è pieno nel rosso Errore, con testo bianco
- **AND** il focus è su "Annulla"

#### Scenario: Annullare un'eliminazione
- **WHEN** l'utente ha appena eliminato un movimento e tocca "Annulla" nel toast
- **THEN** il movimento torna nell'elenco con importo, data, categoria e descrizione di prima, e i totali si aggiornano
- **AND** compare il toast "Movimento ripristinato"
- **AND** il focus è sulla tab scelta

#### Scenario: Focus dopo l'eliminazione
- **WHEN** il movimento è eliminato e l'app torna al mese
- **THEN** il focus è su "Annulla" nel toast, così lo screen reader lo raggiunge senza scorrere l'elenco

### Requirement: Movimento in un mese chiuso
Il sistema SHALL avvisare quando un movimento salvato, nuovo o modificato, ha la data in un mese chiuso (un mese è chiuso dal giorno dopo il suo ultimo giorno). Il toast di successo dice "Movimento salvato. Mese aggiornato: <mese anno>" al posto di "Movimento salvato", e il riepilogo di quel mese include il movimento.

#### Scenario: Spesa inserita dopo la chiusura
- **WHEN** oggi è il 14 dicembre 2026 e l'utente salva una spesa datata 28 novembre 2026
- **THEN** compare il toast di successo "Movimento salvato. Mese aggiornato: novembre 2026", annunciato dallo screen reader

#### Scenario: Entrata inserita dopo la chiusura
- **WHEN** oggi è il 14 dicembre 2026 e l'utente salva un'entrata datata 30 novembre 2026
- **THEN** compare lo stesso toast, e le barre di novembre ricalcolano scala e obiettivi

#### Scenario: Movimento nel mese aperto
- **WHEN** l'utente salva un movimento datato nel mese corrente
- **THEN** il toast dice solo "Movimento salvato"

### Requirement: Nuova entrata dal riepilogo del mese
Il sistema SHALL aprire il form del nuovo movimento con il tipo "Entrata" già scelto quando l'utente tocca "Aggiungi entrata" nel riepilogo di un mese senza entrate. Il form resta quello di sempre: tipo, categoria e data si possono cambiare.

#### Scenario: Form con il tipo Entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il segmento "Entrata" scelto, il menu delle categorie con le sole categorie delle entrate e il focus sul campo importo

#### Scenario: Pulsante Aggiungi in basso
- **WHEN** l'utente tocca il "+"
- **THEN** il form si apre con il tipo "Spesa", come prima
