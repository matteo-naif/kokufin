# Spec Delta

## MODIFIED Requirements

### Requirement: Contenuto utilizzabile
Il sistema SHALL essere completamente utilizzabile con tocco, tastiera e screen reader (TalkBack).

#### Scenario: Tastiera e ordine del focus
- **WHEN** l'utente naviga con la tastiera
- **THEN** ogni controllo è raggiungibile, l'ordine del focus segue l'ordine visivo e il focus è sempre visibile e non coperto da altri elementi

#### Scenario: Bersagli di tocco
- **WHEN** viene mostrato un controllo toccabile
- **THEN** la sua area è di almeno 44 × 44 px

#### Scenario: Nomi dei controlli
- **WHEN** un controllo non ha testo visibile (frecce del mese, calendario, frecce dell'anno nel dialog "Vai al mese", pulsante "+", ingranaggio)
- **THEN** ha un nome accessibile esplicito che inizia con un verbo e dice cosa fa, per esempio "Vai a ottobre 2026", "Mostra il 2025", "Aggiungi movimento", "Apri le impostazioni"

#### Scenario: Conferma di eliminazione
- **WHEN** compare la conferma di eliminazione
- **THEN** il focus si sposta nella conferma, resta al suo interno finché è aperta e torna all'elemento di partenza alla chiusura

#### Scenario: Focus sotto le fasce fisse
- **WHEN** l'utente percorre l'elenco con la tastiera
- **THEN** la pagina scorre in modo che l'elemento a fuoco resti tutto visibile tra le tab e la barra del mese

#### Scenario: Pulsante che sparisce
- **WHEN** l'utente preme un pulsante che dopo l'azione sparisce o si disattiva
- **THEN** il focus resta su quel pulsante o passa a un elemento vicino, mai all'inizio della pagina
