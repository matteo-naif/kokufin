# Spec Delta

## ADDED Requirements

### Requirement: Titolo dei dialog letto una volta
Il sistema SHALL far leggere a TalkBack il titolo di un dialog una sola volta all'apertura.

#### Scenario: Apertura di una conferma
- **WHEN** si apre "Eliminare questo movimento?" con TalkBack attivo
- **THEN** TalkBack legge il titolo una volta e poi l'elemento a fuoco

#### Scenario: Apertura di Vai al mese
- **WHEN** si apre "Vai al mese" con TalkBack attivo
- **THEN** TalkBack legge "Vai al mese" una volta e poi il mese a fuoco
