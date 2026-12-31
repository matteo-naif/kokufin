# Spec Delta

## ADDED Requirements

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
