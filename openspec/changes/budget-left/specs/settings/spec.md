# Spec Delta

## MODIFIED Requirements

### Requirement: Percentuali ideali
Il sistema SHALL permettere di modificare le percentuali dei tre bucket nella pagina Preferenze, con i campi "Necessità (%)", "Desideri (%)" e "Risparmio (%)". Le percentuali decidono il budget di Necessità e Desideri, cioè la posizione della tacca nelle barre del mese, e l'obiettivo del Risparmio. Il default è 50 / 30 / 20: vale finché l'utente non salva le sue percentuali, e non cambia quelle già salvate.

#### Scenario: Somma diversa da 100
- **WHEN** la somma delle tre percentuali non è 100
- **THEN** il salvataggio è bloccato e viene mostrato il totale corrente
- **AND** l'errore resta scritto accanto ai campi, non in un toast

#### Scenario: Salvataggio riuscito
- **WHEN** le percentuali sono valide e l'utente salva
- **THEN** l'app torna alla schermata del mese e mostra il toast di successo "Impostazioni salvate", annunciato dallo screen reader

#### Scenario: Default
- **WHEN** l'utente non ha mai salvato le preferenze e apre la pagina Preferenze
- **THEN** i campi mostrano Necessità 50, Desideri 30 e Risparmio 20

#### Scenario: Percentuali già salvate
- **WHEN** l'utente aveva salvato 30 / 20 / 50 prima di questo aggiornamento
- **THEN** le Preferenze mostrano ancora 30 / 20 / 50 e le tacche di Necessità e Desideri sono al 30% e al 20%
