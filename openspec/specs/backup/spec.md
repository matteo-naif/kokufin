# backup Specification

## Purpose

Permette di salvare tutti i dati in un file JSON e di ripristinarli, così i dati, che restano solo sul telefono, non vanno persi.

## Requirements

### Requirement: Backup e ripristino
Il sistema SHALL esportare tutti i dati in un file JSON e ripristinarli da un file JSON, dalla pagina Backup delle impostazioni.

#### Scenario: Esportazione
- **WHEN** l'utente tocca "Esporta"
- **THEN** il telefono propone di salvare il file con movimenti e impostazioni in una cartella a scelta, con il nome `kokufin-backup-<data>.json` già compilato

#### Scenario: Esportazione nell'app Android
- **WHEN** nell'app Android l'utente sceglie la cartella e conferma
- **THEN** il file è salvato nella cartella scelta e compare il toast "Backup salvato"
- **AND** se l'utente chiude la finestra senza salvare, non compare nessun messaggio

#### Scenario: Ripristino
- **WHEN** l'utente sceglie un file di backup valido e conferma
- **THEN** i dati attuali sono sostituiti da quelli del file
- **AND** l'app torna alla schermata del mese e mostra il toast "Dati ripristinati"

#### Scenario: Conferma del ripristino in rosso
- **WHEN** l'utente sceglie un file di backup e compare la conferma del ripristino
- **THEN** il pulsante di conferma "Ripristina" è pieno nel rosso Errore, con testo bianco
- **AND** il focus è su "Annulla"

#### Scenario: File non valido
- **WHEN** il file non è un backup valido
- **THEN** i dati attuali restano invariati e compare un errore

### Requirement: Cancellazione di tutti i movimenti
Il sistema SHALL permettere di cancellare tutti i movimenti dalla pagina Backup, con un backup salvato prima oppure senza. Le due scelte sono due pulsanti distinti, ognuno con una conferma che dice quanti movimenti si perdono. Percentuali, suoni e tema restano.

#### Scenario: Conferma con backup
- **WHEN** ci sono 47 movimenti in 6 mesi e l'utente tocca "Esporta e cancella"
- **THEN** si apre "Esportare e cancellare tutti i movimenti?" con "Salverai un backup, poi l'app cancellerà 47 movimenti di 6 mesi."
- **AND** le scelte sono "Esporta e cancella" e "Annulla", con il focus su "Annulla"

#### Scenario: Conferma senza backup
- **WHEN** ci sono 47 movimenti in 6 mesi e l'utente tocca "Cancella senza backup"
- **THEN** si apre "Cancellare tutti i movimenti senza backup?" con "Stai per cancellare 47 movimenti di 6 mesi. Non potrai recuperarli."
- **AND** le scelte sono "Cancella senza backup" e "Annulla", con il focus su "Annulla"

#### Scenario: Esporta e cancella
- **WHEN** l'utente conferma "Esporta e cancella" e salva il file
- **THEN** i movimenti sono cancellati, l'app mostra il mese corrente e il toast "Backup salvato, movimenti cancellati"

#### Scenario: Backup non salvato
- **WHEN** l'utente conferma "Esporta e cancella" e chiude la finestra senza salvare, o il salvataggio fallisce
- **THEN** nessun movimento è cancellato

#### Scenario: Senza backup
- **WHEN** l'utente conferma "Cancella senza backup"
- **THEN** i movimenti sono cancellati e compare il toast "Movimenti cancellati"

#### Scenario: Impostazioni conservate
- **WHEN** i movimenti sono stati cancellati
- **THEN** percentuali, suoni e tema sono quelli di prima

#### Scenario: Nessun movimento
- **WHEN** non ci sono movimenti
- **THEN** al posto dei pulsanti c'è "Non ci sono movimenti da cancellare."
