# Spec Delta

## MODIFIED Requirements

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
