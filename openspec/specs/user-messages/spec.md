# user-messages Specification

## Purpose

Definisce come l'app comunica all'utente l'esito delle azioni e gli errori: toast per le conferme e gli errori di un'azione, messaggi accanto ai campi per gli errori di validazione.

## Requirements

### Requirement: Messaggi di errore accanto ai campi
Il sistema SHALL mostrare ogni errore di validazione accanto al campo o al gruppo di campi a cui si riferisce, come riquadro di errore: testo e bordo nel colore Errore, sfondo nella superficie Errore e un'icona di avviso. Il campo non valido ha il bordo nel colore Errore. Il messaggio è annunciato dallo screen reader e collegato al campo. Gli errori di validazione non vanno nei toast.

#### Scenario: Importo non valido
- **WHEN** l'utente salva un movimento con l'importo vuoto
- **THEN** sotto il campo importo compare il riquadro di errore con icona e testo "Inserisci un importo maggiore di zero, per esempio 12,50."
- **AND** il campo importo ha il bordo nel colore Errore e lo screen reader annuncia il messaggio

#### Scenario: Errore di un gruppo di campi
- **WHEN** nelle Preferenze la somma delle percentuali non è 100 e l'utente salva
- **THEN** il messaggio sul totale compare nello stesso riquadro di errore, accanto ai campi

#### Scenario: File di backup non valido
- **WHEN** l'utente sceglie un file che non è un backup valido
- **THEN** l'errore compare nello stesso riquadro di errore, sotto la scelta del file

#### Scenario: Il colore non è l'unico segnale
- **WHEN** compare un messaggio di errore
- **THEN** il messaggio ha testo e icona, e il contrasto del testo sullo sfondo è almeno 4,5:1

### Requirement: Toast chiudibili con uno swipe
Il sistema SHALL permettere di chiudere un toast trascinandolo con il dito a sinistra, a destra o in basso, così un toast che copre un pulsante si toglie senza aspettare che sparisca da solo. Il toast continua a sparire da solo dopo qualche secondo.

#### Scenario: Swipe laterale
- **WHEN** compare il toast "Movimento salvato" e l'utente lo trascina a sinistra o a destra oltre la soglia
- **THEN** il toast si chiude e i pulsanti sotto tornano toccabili

#### Scenario: Swipe in basso
- **WHEN** l'utente trascina un toast verso il basso oltre la soglia
- **THEN** il toast si chiude

#### Scenario: Trascinamento breve
- **WHEN** l'utente trascina un toast meno della soglia e lo rilascia
- **THEN** il toast torna al suo posto e resta visibile fino alla chiusura automatica
