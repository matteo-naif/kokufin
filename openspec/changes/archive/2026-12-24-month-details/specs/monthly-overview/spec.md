# Spec Delta

## MODIFIED Requirements

### Requirement: Elenco movimenti
Il sistema SHALL mostrare nella tab "Movimenti" i movimenti del mese, dal più recente, raggruppati per giorno, con un'intestazione come "Martedì 3". Ogni riga ha icona della categoria, testo, importo e una freccia che dice che la riga si apre. Il testo è la descrizione, con sotto il nome della categoria; senza descrizione è solo il nome. Le entrate sono verdi con "+", le uscite hanno il colore del testo con "−" (U+2212), senza rosso, perché una spesa non è un avviso.

#### Scenario: Ordine dell'elenco
- **WHEN** il mese ha più movimenti
- **THEN** l'elenco le mostra dalla più recente alla meno recente

#### Scenario: Movimenti dello stesso giorno
- **WHEN** più movimenti hanno la stessa data
- **THEN** compaiono sotto una sola intestazione del giorno, dall'ultima inserita

#### Scenario: Entrate e uscite
- **WHEN** il mese ha entrate e uscite
- **THEN** l'importo delle entrate è verde con "+" e quello delle uscite ha il colore del testo con "−"

#### Scenario: Riga che si apre
- **WHEN** il mese ha almeno un movimento
- **THEN** ogni riga ha una freccia verso destra all'estremità destra, dopo l'importo
- **AND** la freccia è decorativa: lo screen reader legge solo descrizione, categoria e importo
- **AND** toccando la riga si apre la modifica del movimento

#### Scenario: Icona della categoria
- **WHEN** il mese ha una spesa "Ristoranti" e un'entrata "Stipendio"
- **THEN** ogni riga ha a sinistra, prima del testo, l'icona della propria categoria in un cerchio con il colore del bucket, verde per l'entrata
- **AND** l'icona è decorativa: lo screen reader legge solo descrizione, categoria e importo

#### Scenario: Riga senza descrizione
- **WHEN** un movimento "Ristoranti" non ha descrizione, o ha una descrizione vuota
- **THEN** la riga mostra tra icona e importo solo "Ristoranti"

#### Scenario: Riga con descrizione
- **WHEN** un movimento "Spesa alimentare" ha la descrizione "mercato"
- **THEN** la riga mostra "mercato" e sotto, più piccolo, "Spesa alimentare"
- **AND** lo screen reader legge "mercato", "Spesa alimentare" e l'importo

#### Scenario: Nota lunga
- **WHEN** un movimento ha una descrizione più lunga di due righe, anche con una parola senza spazi
- **THEN** la riga mostra le prime due righe, poi la categoria, e non si allarga oltre lo schermo
