# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
