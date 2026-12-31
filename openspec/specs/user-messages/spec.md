# user-messages Specification

## Purpose

Definisce come l'app comunica all'utente l'esito delle azioni e gli errori: toast per le conferme e gli errori di un'azione, messaggi accanto ai campi per gli errori di validazione.

## Requirements

### Requirement: Toast chiudibili con uno swipe
Il sistema SHALL permettere di chiudere un toast trascinandolo con il dito a sinistra, a destra o in basso, così un toast che copre un pulsante si toglie senza aspettare che sparisca da solo. I toast senza un'azione continuano a sparire da soli dopo qualche secondo.

#### Scenario: Swipe laterale
- **WHEN** compare il toast "Movimento salvato" e l'utente lo trascina a sinistra o a destra oltre la soglia
- **THEN** il toast si chiude e i pulsanti sotto tornano toccabili

#### Scenario: Swipe in basso
- **WHEN** l'utente trascina un toast verso il basso oltre la soglia
- **THEN** il toast si chiude

#### Scenario: Trascinamento breve
- **WHEN** l'utente trascina un toast meno della soglia e lo rilascia
- **THEN** il toast torna al suo posto e resta visibile fino alla chiusura automatica, se prevista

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

### Requirement: Toast con un'azione
Il sistema SHALL tenere aperto un toast che contiene un'azione finché l'utente sceglie l'azione, lo chiude o passa ad altro: cambia mese, apre un movimento o apre le impostazioni. Il toast ha un pulsante per chiuderlo.

#### Scenario: Nessuna scadenza
- **WHEN** compare "Movimento eliminato" con "Annulla" e passano 60 secondi senza tocchi
- **THEN** il toast è ancora visibile

#### Scenario: Chiusura
- **WHEN** l'utente tocca la ✕
- **THEN** il toast si chiude, l'eliminazione resta e il focus va alla tab scelta

#### Scenario: Chiusura implicita
- **WHEN** il toast è aperto e l'utente cambia mese
- **THEN** il toast si chiude, l'eliminazione resta e il focus resta sul controllo toccato

#### Scenario: Swipe con il focus nel toast
- **WHEN** il focus è su "Annulla" e l'utente chiude il toast con uno swipe
- **THEN** il focus va alla tab scelta

#### Scenario: Ultima riga raggiungibile
- **WHEN** il toast è aperto e l'utente scorre fino in fondo
- **THEN** l'ultimo movimento non è coperto dal toast
