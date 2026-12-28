# Spec Delta

## ADDED Requirements

### Requirement: Tema chiaro e scuro
Il sistema SHALL offrire tre scelte nella pagina "Aspetto": Sistema, che segue il telefono, Chiaro e Scuro. La scelta predefinita è Sistema. Si applica al tocco, senza salvare, e resta dopo la chiusura dell'app.

#### Scenario: Prima apertura
- **WHEN** l'utente non ha mai scelto un tema e il telefono è sul tema scuro
- **THEN** l'app si apre scura

#### Scenario: Cambio del telefono
- **WHEN** la scelta è Sistema e il telefono passa al tema chiaro con l'app aperta
- **THEN** l'app diventa chiara senza riavvio

#### Scenario: Scelta fissa
- **WHEN** la scelta è Scuro e il telefono è sul tema chiaro
- **THEN** l'app resta scura anche dopo la riapertura

#### Scenario: Avvio senza lampi
- **WHEN** l'app parte con il tema scuro
- **THEN** la prima schermata dell'app è già scura

#### Scenario: Barre di sistema
- **WHEN** l'app è scura su Android con il telefono sul tema chiaro, o chiara con il telefono sul tema scuro
- **THEN** orologio, icone e barra dei gesti restano leggibili, su uno sfondo uguale a quello dell'app

#### Scenario: Avvio a freddo con una scelta fissa
- **WHEN** la scelta è Scuro, il telefono è sul tema chiaro e l'app si riapre dopo essere stata chiusa
- **THEN** l'app e lo sfondo delle barre sono subito scuri; da Android 12 lo è anche lo splash

#### Scenario: Scelta accessibile
- **WHEN** lo screen reader o la tastiera raggiungono le tre voci
- **THEN** sono un gruppo "Tema" di pulsanti di opzione, si scorrono con le frecce e dicono quale è scelta

### Requirement: Tema fuori dai dati
Il sistema SHALL trattare il tema come una preferenza del telefono: non entra nel backup e non cambia con un ripristino.

#### Scenario: Ripristino su un altro telefono
- **WHEN** l'utente ripristina un backup su un telefono con il tema Scuro
- **THEN** il tema resta Scuro
