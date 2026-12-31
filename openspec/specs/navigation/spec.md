# navigation Specification

## Purpose

Definisce come ci si sposta tra le viste: un indirizzo per ognuna, il ritorno al mese con il tasto Indietro, la freccia indietro e il pulsante Aggiungi.

## Requirements

### Requirement: Un indirizzo per ogni vista
Il sistema SHALL dare a ogni vista un indirizzo proprio, nella forma con `#` perché l'app è caricata da file locali: `#/` per il mese, `#/transactions/new` per il nuovo movimento, `#/transactions/{id}` per la modifica, `#/settings` per l'indice delle impostazioni, `#/settings/preferences` per le preferenze, `#/settings/appearance` per l'aspetto, `#/settings/backup` per il backup. Mese e tab scelti non fanno parte dell'indirizzo.

#### Scenario: Apertura di una vista
- **WHEN** l'utente apre una vista dalla schermata del mese
- **THEN** l'indirizzo cambia in quello della vista e la vista viene mostrata

#### Scenario: Movimento inesistente
- **WHEN** l'indirizzo punta a un movimento che non esiste, per esempio perché è stato eliminato
- **THEN** l'app mostra la schermata del mese

#### Scenario: Indirizzo sconosciuto
- **WHEN** l'indirizzo non corrisponde a nessuna vista
- **THEN** l'app mostra la schermata del mese

### Requirement: Tasto Indietro
Il sistema SHALL riportare alla vista da cui si è arrivati con il tasto Indietro di Android o del browser, senza chiudere l'app da una vista secondaria. Dal form del movimento e dall'indice delle impostazioni si torna al mese; da Preferenze, Aspetto e Backup si torna all'indice delle impostazioni.

#### Scenario: Indietro da una vista secondaria
- **WHEN** l'utente è nel form del movimento o nell'indice delle impostazioni e preme Indietro
- **THEN** l'app torna alla schermata del mese, con lo stesso mese e la stessa tab di prima

#### Scenario: Indietro da una sezione delle impostazioni
- **WHEN** l'utente è in Preferenze, in Aspetto o in Backup e preme Indietro
- **THEN** l'app torna all'indice delle impostazioni

#### Scenario: Indietro dal mese
- **WHEN** l'utente è nella schermata del mese, senza viste da cui tornare, e preme il tasto Indietro di Android
- **THEN** l'app si chiude, come ogni app Android dalla schermata principale

#### Scenario: Ritorno dopo Salva, Elimina o ripristino
- **WHEN** l'utente salva o elimina un movimento o conferma il ripristino di un backup
- **THEN** l'app torna alla schermata del mese, con lo stesso mese e la stessa tab di prima, togliendo dalla cronologia le viste aperte dopo il mese, così un Indietro successivo non le riapre

#### Scenario: Indietro con un dialog aperto
- **WHEN** è aperto un dialog, per esempio "Vai al mese" o una conferma di eliminazione, e l'utente preme il tasto Indietro di Android
- **THEN** si chiude solo il dialog, come con "Annulla": l'app non si chiude e la vista sotto il dialog non cambia

#### Scenario: Indietro con la lista di un menu aperta
- **WHEN** è aperta la lista di un menu a tendina, per esempio le categorie nel form del movimento, e l'utente preme il tasto Indietro di Android
- **THEN** si chiude solo la lista, senza scegliere una voce: il form resta aperto con i valori inseriti

#### Scenario: Focus nelle conferme
- **WHEN** si apre una conferma, per esempio di eliminazione
- **THEN** il focus va una sola volta su "Annulla", senza passare dal pulsante dell'azione

### Requirement: Freccia indietro
Il sistema SHALL mostrare nell'intestazione di ogni vista secondaria (form del movimento, indice delle impostazioni, Preferenze, Aspetto, Backup) un pulsante con la freccia indietro, accanto al titolo. Il pulsante fa come il tasto Indietro e nel form del movimento è l'unico modo visibile per uscire senza salvare: non c'è un pulsante Annulla.

#### Scenario: Tocco della freccia
- **WHEN** l'utente tocca la freccia indietro
- **THEN** l'app torna alla vista da cui era arrivato, come con il tasto Indietro, senza salvare le modifiche del form e togliendo la vista dalla cronologia

#### Scenario: Vista aperta direttamente dall'indirizzo
- **WHEN** la vista è stata aperta direttamente dal suo indirizzo e l'utente tocca la freccia
- **THEN** l'app mostra la vista madre (il mese, o l'indice delle impostazioni per Preferenze, Aspetto e Backup) senza uscire dall'app

#### Scenario: Freccia accessibile
- **WHEN** viene mostrata la freccia indietro
- **THEN** ha il nome accessibile "Torna indietro", l'icona è nascosta allo screen reader e l'area di tocco è di almeno 44 × 44 px

### Requirement: Barra del mese
Il sistema SHALL mostrare nella schermata del mese, e solo lì, due elementi fissi in basso: a sinistra una barra con mese precedente, "Vai al mese", mese successivo e, fuori dal mese corrente, il ritorno al mese corrente; a destra il pulsante "+", che apre il nuovo movimento. Barra e "+" non si nascondono e non cambiano forma con lo scroll. La barra segue la *floating toolbar* di Material 3.

#### Scenario: Nuovo movimento
- **WHEN** l'utente tocca il "+"
- **THEN** si apre il form del nuovo movimento

#### Scenario: Bersagli
- **WHEN** viene mostrata la barra
- **THEN** ogni suo pulsante è di almeno 48 × 48 px e il "+" di 56 × 56 px

#### Scenario: Nomi accessibili
- **WHEN** lo screen reader percorre la barra
- **THEN** trova un gruppo di navigazione "Mese" con "Vai a <mese precedente>", "<mese mostrato>, scegli il mese" e "Vai a <mese successivo>", poi il pulsante "Aggiungi movimento"

#### Scenario: Ultimo movimento visibile
- **WHEN** l'utente scorre fino in fondo all'elenco
- **THEN** l'ultimo movimento, importo compreso, non è coperto dalla barra né dal "+"

#### Scenario: Carattere ingrandito
- **WHEN** il carattere è al 200% o la larghezza è 320 px
- **THEN** barra e "+" stanno su una riga senza sovrapporsi, anche con il pulsante del mese corrente

#### Scenario: Solo nella schermata del mese
- **WHEN** l'utente apre una vista secondaria
- **THEN** barra e "+" non compaiono
