# Spec Delta

## MODIFIED Requirements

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
