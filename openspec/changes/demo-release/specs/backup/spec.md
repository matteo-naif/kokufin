# Spec Delta

## ADDED Requirements

### Requirement: Dati di esempio
Il sistema SHALL offrire nella pagina Backup "Carica dati di esempio", che sostituisce i movimenti con movimenti finti su sei mesi, l'ultimo dei quali è quello corrente. Percentuali, suoni e tema restano.

#### Scenario: Con movimenti presenti
- **WHEN** ci sono 47 movimenti in 6 mesi e l'utente tocca "Carica dati di esempio"
- **THEN** si apre "Sostituire i movimenti con quelli di esempio?" con "Perderai 47 movimenti di 6 mesi, se non hai un backup. Percentuali e suoni restano." e il focus su "Annulla"

#### Scenario: Senza movimenti
- **WHEN** non ci sono movimenti e l'utente tocca "Carica dati di esempio"
- **THEN** i dati si caricano senza conferma

#### Scenario: Dopo il caricamento
- **WHEN** i dati di esempio sono caricati
- **THEN** l'app mostra il mese corrente e il toast "Dati di esempio caricati"

#### Scenario: Nessuna data futura
- **WHEN** l'utente li carica il 5 del mese
- **THEN** nel mese corrente non ci sono movimenti dopo il 5

#### Scenario: Prima apertura
- **WHEN** l'app Android non ha movimenti
- **THEN** la schermata del mese non propone i dati di esempio
