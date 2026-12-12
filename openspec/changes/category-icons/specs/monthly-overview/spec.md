# Spec Delta

## MODIFIED Requirements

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
