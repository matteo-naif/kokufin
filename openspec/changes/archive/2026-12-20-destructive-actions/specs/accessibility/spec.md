# Spec Delta

## ADDED Requirements

### Requirement: Pulsanti disattivati riconoscibili
Il sistema SHALL mostrare ogni pulsante disattivato con un aspetto diverso da quello attivo, in grigio, senza il colore della sua azione, e SHALL esporlo come disattivato alle tecnologie assistive.

#### Scenario: Conferma dopo il tocco
- **WHEN** l'utente tocca "Elimina" nella conferma "Eliminare questo movimento?" e l'eliminazione è in corso
- **THEN** il pulsante "Elimina" è grigio, senza rosso, e non risponde a un secondo tocco
- **AND** lo screen reader lo annuncia come disattivato

#### Scenario: Salvataggio in corso
- **WHEN** l'utente tocca "Salva" nel form del movimento e il salvataggio è in corso
- **THEN** il pulsante "Salva" è grigio, senza il marrone primario

#### Scenario: Pulsante con bordo disattivato
- **WHEN** un pulsante con bordo, come "Elimina" del form, è disattivato
- **THEN** bordo e testo sono grigi e lo sfondo resta quello della schermata
