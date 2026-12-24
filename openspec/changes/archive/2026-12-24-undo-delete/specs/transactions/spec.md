# Spec Delta

## MODIFIED Requirements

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
