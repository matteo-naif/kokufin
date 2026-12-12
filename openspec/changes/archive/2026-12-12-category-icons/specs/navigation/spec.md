# Spec Delta

## MODIFIED Requirements

### Requirement: Tasto Indietro
Il sistema SHALL riportare alla vista da cui si è arrivati con il tasto Indietro di Android o del browser, senza chiudere l'app da una vista secondaria. Dal form del movimento e dall'indice delle impostazioni si torna al mese; da Preferenze e Backup si torna all'indice delle impostazioni.

#### Scenario: Indietro da una vista secondaria
- **WHEN** l'utente è nel form del movimento o nell'indice delle impostazioni e preme Indietro
- **THEN** l'app torna alla schermata del mese, con lo stesso mese e la stessa tab di prima

#### Scenario: Indietro da una sezione delle impostazioni
- **WHEN** l'utente è in Preferenze o in Backup e preme Indietro
- **THEN** l'app torna all'indice delle impostazioni

#### Scenario: Indietro dal mese
- **WHEN** l'utente è nella schermata del mese, senza viste da cui tornare, e preme il tasto Indietro di Android
- **THEN** l'app si chiude, come ogni app Android dalla schermata principale

#### Scenario: Ritorno dopo Salva, Elimina o ripristino
- **WHEN** l'utente salva o elimina un movimento, salva le preferenze o conferma il ripristino di un backup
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
