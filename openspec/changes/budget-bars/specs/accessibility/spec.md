# Spec Delta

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
