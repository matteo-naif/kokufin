# Spec Delta

## MODIFIED Requirements

### Requirement: Contenuto comprensibile
Il sistema SHALL rendere chiari etichette, errori e lingua.

#### Scenario: Etichette dei campi
- **WHEN** viene mostrato un campo di input
- **THEN** ha un'etichetta visibile collegata al campo, non solo un segnaposto

#### Scenario: Errore di validazione
- **WHEN** un campo non è valido (importo non valido, categoria mancante)
- **THEN** il messaggio è in testo, indica come correggere, è associato al campo ed è annunciato dallo screen reader

#### Scenario: Lingua
- **WHEN** l'app viene caricata
- **THEN** il documento dichiara `lang="it"`
