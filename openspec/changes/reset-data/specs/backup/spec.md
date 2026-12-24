# Spec Delta

## ADDED Requirements

### Requirement: Cancellazione di tutti i movimenti
Il sistema SHALL permettere di cancellare tutti i movimenti dalla pagina Backup, dopo una conferma che dice quanti sono e propone di salvare prima un backup. Percentuali, suoni e tema restano.

#### Scenario: Conferma
- **WHEN** ci sono 47 movimenti in 6 mesi e l'utente tocca "Cancella tutti i movimenti"
- **THEN** si apre "Cancellare tutti i movimenti?" con "Stai per cancellare 47 movimenti di 6 mesi. Senza un backup non potrai recuperarli."
- **AND** le scelte sono "Esporta e cancella", "Cancella senza backup" e "Annulla", con il focus su "Annulla"

#### Scenario: Esporta e cancella
- **WHEN** l'utente sceglie "Esporta e cancella" e salva il file
- **THEN** i movimenti sono cancellati, l'app mostra il mese corrente e il toast "Backup salvato, movimenti cancellati"

#### Scenario: Backup non salvato
- **WHEN** l'utente sceglie "Esporta e cancella" e chiude la finestra senza salvare, o il salvataggio fallisce
- **THEN** nessun movimento è cancellato

#### Scenario: Senza backup
- **WHEN** l'utente sceglie "Cancella senza backup"
- **THEN** i movimenti sono cancellati e compare il toast "Movimenti cancellati"

#### Scenario: Impostazioni conservate
- **WHEN** i movimenti sono stati cancellati
- **THEN** percentuali, suoni e tema sono quelli di prima

#### Scenario: Nessun movimento
- **WHEN** non ci sono movimenti
- **THEN** al posto del pulsante c'è "Non ci sono movimenti da cancellare."
