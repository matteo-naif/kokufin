# releases Specification

## Purpose

Definisce come una versione dell'app arriva a chi la vuole installare dal repository.

## Requirements

### Requirement: APK nella release
Il progetto SHALL allegare a ogni release su GitHub un APK installabile, generato dal codice del tag e firmato sempre con la stessa chiave.

#### Scenario: Nuovo tag
- **WHEN** viene pubblicato il tag `0.8.0`
- **THEN** la release `0.8.0` contiene `kokufin-0.8.0-debug.apk`

#### Scenario: Aggiornamento
- **WHEN** l'utente installa l'APK della release sopra una versione precedente dell'app firmata con la stessa chiave
- **THEN** Android aggiorna l'app e i dati restano

#### Scenario: Versione diversa dal tag
- **WHEN** il tag non è uguale alla versione di `package.json`
- **THEN** il workflow fallisce e non pubblica nessun APK

#### Scenario: Test falliti
- **WHEN** un test fallisce
- **THEN** il workflow non pubblica nessun APK
