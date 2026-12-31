# Spec Delta

## REMOVED Requirements

### Requirement: Ripartizione per categoria
**Reason**: le barre ripetevano l'ordine dell'elenco e non dicevano quanto pesa ogni categoria
**Migration**: vedi "Spese per categoria"

## ADDED Requirements

### Requirement: Spese per categoria
Il sistema SHALL mostrare, per il mese selezionato, il totale speso e un elenco unico delle categorie con spese, dalla più alta. Ogni riga ha icona, nome, bucket, importo e percentuale sul totale speso. Se le categorie sono più di cinque si vedono le prime cinque e una riga che apre le altre.

#### Scenario: Titolo
- **WHEN** il mese ha 1.162,59 € di spese in 12 categorie
- **THEN** il titolo è "Hai speso 1.162,59 €" e sotto c'è "In 12 categorie. Percentuali sul totale speso."

#### Scenario: Riga di una categoria
- **WHEN** Casa vale 520 € su 1.162,59 €
- **THEN** la riga ha l'icona, "Casa (affitto/mutuo)" con sotto "Necessità", e a destra "520,00 €" con sotto "45%"

#### Scenario: Percentuale piccola
- **WHEN** una categoria vale meno dello 0,5% del totale
- **THEN** la percentuale dice "meno dell'1%"

#### Scenario: Altre categorie
- **WHEN** il mese ha 12 categorie
- **THEN** dopo le prime cinque c'è "Altre 7 categorie", con il loro totale e la loro percentuale
- **AND** il tocco le mostra tutte e la riga diventa "Mostra solo le prime 5"

#### Scenario: Poche categorie
- **WHEN** il mese ha cinque categorie o meno
- **THEN** si vedono tutte e non c'è la riga per aprire le altre

#### Scenario: Cambio di mese
- **WHEN** il mese cambia con l'elenco aperto
- **THEN** la vista mostra il nuovo mese con l'elenco richiuso

#### Scenario: Nessuna spesa
- **WHEN** il mese non ha spese
- **THEN** al posto dell'elenco c'è un solo testo che lo dice

#### Scenario: Lettura
- **WHEN** lo screen reader percorre la vista
- **THEN** trova un elenco con nome, bucket, importo e percentuale di ogni categoria, e la riga finale come pulsante espanso o compresso
