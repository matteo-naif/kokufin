# Spec Delta

## MODIFIED Requirements

### Requirement: Nuova entrata dal riepilogo del mese
Il sistema SHALL aprire il form del nuovo movimento con il tipo "Entrata" già scelto quando l'utente tocca "Aggiungi entrata" nel riepilogo di un mese senza entrate. Il form resta quello di sempre: tipo, categoria e data si possono cambiare.

#### Scenario: Form con il tipo Entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il segmento "Entrata" scelto, il menu delle categorie con le sole categorie delle entrate e il focus sul campo importo

#### Scenario: Pulsante Aggiungi in basso
- **WHEN** l'utente tocca il "+"
- **THEN** il form si apre con il tipo "Spesa", come prima
