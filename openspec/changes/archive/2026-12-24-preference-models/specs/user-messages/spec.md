# Spec Delta

## REMOVED Requirements

### Requirement: Messaggi di errore accanto ai campi
**Reason**: lo scenario dell'errore di gruppo non esiste più: la somma delle percentuali è sempre 100
**Migration**: vedi "Errori di validazione accanto ai campi", uguale per il resto

## ADDED Requirements

### Requirement: Errori di validazione accanto ai campi
Il sistema SHALL mostrare ogni errore di validazione accanto al campo a cui si riferisce, come riquadro di errore: testo e bordo nel colore Errore, sfondo nella superficie Errore e un'icona di avviso. Il campo non valido ha il bordo nel colore Errore. Il messaggio è annunciato dallo screen reader e collegato al campo. Gli errori di validazione non vanno nei toast.

#### Scenario: Importo non valido
- **WHEN** l'utente salva un movimento con l'importo vuoto
- **THEN** sotto il campo importo compare il riquadro di errore con icona e testo "Inserisci un importo maggiore di zero, per esempio 12,50."
- **AND** il campo importo ha il bordo nel colore Errore e lo screen reader annuncia il messaggio

#### Scenario: File di backup non valido
- **WHEN** l'utente sceglie un file che non è un backup valido
- **THEN** l'errore compare nello stesso riquadro di errore, sotto la scelta del file

#### Scenario: Il colore non è l'unico segnale
- **WHEN** compare un messaggio di errore
- **THEN** il messaggio ha testo e icona, e il contrasto del testo sullo sfondo è almeno 4,5:1
