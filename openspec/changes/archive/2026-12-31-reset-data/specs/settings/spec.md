# Spec Delta

## MODIFIED Requirements

### Requirement: Indice delle impostazioni
Il sistema SHALL mostrare la schermata Impostazioni come un indice di sezioni, come le impostazioni di Android: ogni voce è un link a tutta riga con il nome della sezione e una riga di descrizione, e apre la pagina della sezione. Le sezioni sono "Preferenze" (percentuali ideali e suoni), "Aspetto" (tema chiaro o scuro) e "Backup" (esporta, importa e cancella i dati).

#### Scenario: Apertura di una sezione
- **WHEN** l'utente tocca una voce dell'indice
- **THEN** si apre la pagina della sezione, con il nome della sezione come titolo

#### Scenario: Voci accessibili
- **WHEN** viene mostrato l'indice
- **THEN** ogni voce è un link con nome e descrizione letti dallo screen reader e l'area di tocco è alta almeno 44 px
