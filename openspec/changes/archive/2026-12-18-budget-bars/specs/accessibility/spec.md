# Spec Delta

## MODIFIED Requirements

### Requirement: Contenuto percepibile
Il sistema SHALL presentare testo, controlli e grafici in modo percepibile senza dipendere dalla vista, dal colore o dalla dimensione dello schermo.

#### Scenario: Contrasto del testo
- **WHEN** viene mostrato del testo
- **THEN** il suo contrasto con lo sfondo è almeno 4,5:1 (3:1 per il testo grande, da 24 px, o da 19 px in grassetto)

#### Scenario: Contrasto dei componenti
- **WHEN** viene mostrato un bordo di campo, un'icona informativa, una barra o un indicatore di focus
- **THEN** il suo contrasto con lo sfondo adiacente è almeno 3:1

#### Scenario: Informazione non affidata al colore
- **WHEN** Necessità o Desideri superano il loro obiettivo
- **THEN** lo sforamento è comunicato da un testo ("Sforato di X €"), da un'icona e dalle righe diagonali della barra, non dal colore

#### Scenario: Grafico per chi non lo vede
- **WHEN** viene mostrato il grafico di ripartizione
- **THEN** ogni riga è un elemento di un elenco `ul` con categoria e importo in testo, letto dallo screen reader, e la barra è decorativa e nascosta alle tecnologie assistive

#### Scenario: Testo ingrandito
- **WHEN** la dimensione del carattere del telefono è al 200% o la larghezza è 320 px
- **THEN** il contenuto resta leggibile, senza testo tagliato o sovrapposto e senza scorrimento orizzontale

## ADDED Requirements

### Requirement: Nome, ruolo e valore dei componenti
Il sistema SHALL esporre nome, ruolo e valore di ogni componente a screen reader e tecnologie assistive.

#### Scenario: Barre dei bucket
- **WHEN** vengono mostrate le barre del mese
- **THEN** per ogni bucket lo screen reader legge una frase con nome, importo, obiettivo e testo di stato; barre e riquadri sono nascosti alle tecnologie assistive

#### Scenario: Struttura della pagina
- **WHEN** viene mostrata una schermata
- **THEN** ha un solo `h1`, una gerarchia di titoli senza salti e regioni semantiche (`main`, `nav`)

## REMOVED Requirements

### Requirement: Nome, ruolo e valore esposti
**Reason**: lo scenario "Zone del waffle" descrive il waffle, che non c'è più, e un MODIFIED non può togliere uno scenario.
**Migration**: "Nome, ruolo e valore dei componenti", con lo stesso testo, lo scenario "Barre dei bucket" al posto di "Zone del waffle" e "Struttura della pagina" invariato.
