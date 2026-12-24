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
