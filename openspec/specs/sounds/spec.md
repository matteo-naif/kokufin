# sounds Specification

## Purpose

Dà un riscontro sonoro breve ai pulsanti di azione, che si aggiunge a quello visivo e si può disattivare dalle impostazioni.

## Requirements

### Requirement: Suoni dei pulsanti
Il sistema SHALL riprodurre un suono breve per i pulsanti di azione: "+" Aggiungi movimento al tocco, Salva quando il movimento è salvato, Elimina nella conferma quando il movimento è eliminato. Salva ed Elimina suonano a risultato ottenuto, così un salvataggio bloccato dalla validazione non suona. I suoni vengono dal pacchetto Interface Sounds di Kenney (https://kenney.nl/assets/interface-sounds), in licenza CC0, che non chiede crediti: `click_002` per "+", `confirmation_001` per Salva, `drop_002` per Elimina. I file audio sono inclusi nell'app e funzionano senza connessione. Il suono si aggiunge al riscontro visivo e non lo sostituisce: nessuna informazione è affidata solo all'audio.

#### Scenario: Tocco di un pulsante di azione
- **WHEN** i suoni sono attivi e l'utente tocca un pulsante di azione
- **THEN** l'app riproduce il suono associato, senza ritardare l'azione

#### Scenario: Salvataggio bloccato
- **WHEN** l'utente tocca Salva ma un campo non è valido
- **THEN** non parte nessun suono

#### Scenario: Senza connessione
- **WHEN** il telefono è offline
- **THEN** i suoni si riproducono come quando è online

#### Scenario: Suoni disattivati
- **WHEN** l'utente ha disattivato i suoni nelle impostazioni
- **THEN** nessun pulsante riproduce suoni

### Requirement: Interruttore dei suoni
Il sistema SHALL permettere di attivare e disattivare i suoni dalla pagina Preferenze delle impostazioni, in una sezione "Suoni" con un titolo proprio, separata dalla divisione delle entrate. Una riga di testo dice cosa fanno i suoni ed è collegata all'interruttore "Suoni al tocco". La scelta è salvata con le altre impostazioni. Di default i suoni sono attivi.

#### Scenario: Disattivazione
- **WHEN** l'utente spegne l'interruttore "Suoni al tocco"
- **THEN** la scelta resta salvata anche dopo la chiusura dell'app

#### Scenario: Interruttore accessibile
- **WHEN** viene mostrato l'interruttore "Suoni al tocco"
- **THEN** ha un'etichetta visibile, lo stato acceso o spento è letto dallo screen reader e l'area di tocco è di almeno 44 × 44 px

#### Scenario: Sezione dei suoni
- **WHEN** viene mostrata la pagina Preferenze
- **THEN** i suoni hanno un titolo di sezione "Suoni", raggiungibile con la navigazione per titoli, e la riga "Un suono breve quando tocchi Aggiungi, Salva ed Elimina." è letta come descrizione dell'interruttore
