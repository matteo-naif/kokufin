# Spec Delta

## ADDED Requirements

### Requirement: Invito della demo web
Il sistema SHALL mostrare nella schermata del mese, solo nella versione web e solo quando non c'è nessun movimento in nessun mese, l'avviso "Demo: i dati restano in questo browser e possono andare persi." e il pulsante "Carica dati di esempio". Il pulsante carica gli stessi dati della pagina Backup, senza conferma.

#### Scenario: Demo vuota
- **WHEN** un visitatore apre la versione web senza movimenti
- **THEN** la schermata del mese mostra l'avviso e il pulsante "Carica dati di esempio"

#### Scenario: Caricamento dei dati
- **WHEN** il visitatore tocca "Carica dati di esempio"
- **THEN** l'app mostra il mese corrente con i dati di esempio e il toast "Dati di esempio caricati"
- **AND** l'avviso e il pulsante non ci sono più, e il focus va sulla tab scelta

#### Scenario: Mese vuoto con movimenti in altri mesi
- **WHEN** la versione web ha movimenti solo a novembre e il visitatore apre dicembre
- **THEN** l'avviso e il pulsante non compaiono

#### Scenario: App Android
- **WHEN** l'app Android non ha movimenti
- **THEN** l'avviso e il pulsante non compaiono
