# appearance Specification

## Purpose

Definisce l'aspetto comune a tutta l'app: forme dei componenti, colori per ruolo e tema.

## Requirements

### Requirement: Forme dei componenti
Il sistema SHALL usare un raggio degli angoli per ruolo, uguale in tutte le viste: pillola per pulsanti, segmented button e barre dei grafici; 12 px per campi, menu, riquadri, celle, messaggi di errore e toast; 28 px per i dialog; 16 px per il pulsante "+".

#### Scenario: Pulsanti e campi
- **WHEN** l'utente apre il form di un movimento
- **THEN** "Salva" ed "Elimina" sono a pillola e i campi hanno angoli da 12 px

#### Scenario: Dialog
- **WHEN** si apre una conferma o "Vai al mese"
- **THEN** il dialog ha angoli da 28 px e i pulsanti al suo interno sono a pillola

#### Scenario: Focus visibile
- **WHEN** un pulsante o un campo riceve il focus da tastiera
- **THEN** il contorno segue la sua forma, non è tagliato e ha un contrasto di almeno 3:1 con lo sfondo

### Requirement: Colori per ruolo
Il sistema SHALL prendere ogni colore da un token con il nome del suo ruolo, senza valori scritti nei componenti.

#### Scenario: Testo su un fondo pieno
- **WHEN** viene mostrato un pulsante pieno, primario o distruttivo
- **THEN** il testo usa il token del testo sui fondi pieni e ha un contrasto di almeno 4,5:1

### Requirement: Colore dei bucket
Il sistema SHALL usare lo stesso colore per lo stesso bucket ovunque: marrone scuro per Necessità, marrone chiaro per Desideri, verde per le entrate. Il colore non è mai l'unico modo per riconoscere il bucket.

#### Scenario: Icona della categoria
- **WHEN** viene mostrata l'icona di una categoria nell'elenco, in Categorie o nel form
- **THEN** sta in un cerchio con il colore del suo bucket, e l'icona ha un contrasto di almeno 3:1 con il cerchio

#### Scenario: Bucket senza colore
- **WHEN** l'utente non distingue i due marroni
- **THEN** il bucket è scritto nella vista Categorie e nei gruppi del menu del form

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
