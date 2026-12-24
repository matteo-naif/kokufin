# Spec Delta

## REMOVED Requirements

### Requirement: Pulsante Aggiungi in basso
**Reason**: il FAB esteso copre gli importi e cambia forma con lo scroll
**Migration**: il "+" di "Barra del mese" apre il nuovo movimento dalla stessa posizione

## ADDED Requirements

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
