# settings Specification

## Purpose

Raccoglie le preferenze dell'app, come le percentuali ideali dei bucket e i suoni, e dà accesso al backup.

## Requirements

### Requirement: Indice delle impostazioni
Il sistema SHALL mostrare la schermata Impostazioni come un indice di sezioni, come le impostazioni di Android: ogni voce è un link a tutta riga con il nome della sezione e una riga di descrizione, e apre la pagina della sezione. Le sezioni sono "Preferenze" (percentuali ideali e suoni), "Aspetto" (tema chiaro o scuro) e "Backup" (esporta, importa e cancella i dati).

#### Scenario: Apertura di una sezione
- **WHEN** l'utente tocca una voce dell'indice
- **THEN** si apre la pagina della sezione, con il nome della sezione come titolo

#### Scenario: Voci accessibili
- **WHEN** viene mostrato l'indice
- **THEN** ogni voce è un link con nome e descrizione letti dallo screen reader e l'area di tocco è alta almeno 44 px

### Requirement: Divisione delle entrate
Il sistema SHALL permettere di scegliere nella pagina Preferenze come dividere le entrate tra Necessità, Desideri e Risparmio: con un modello pronto (Equilibrio 50 / 30 / 20, Casa al primo posto 60 / 20 / 20, Metto da parte 50 / 20 / 30) o "Su misura". La somma è sempre 100. La divisione decide la tacca del budget di Necessità e Desideri e l'obiettivo del Risparmio. Vale dopo "Salva". Il default è Equilibrio.

#### Scenario: Default
- **WHEN** l'utente non ha mai salvato le preferenze e apre la pagina
- **THEN** è scelto "Equilibrio"

#### Scenario: Scelta di un modello
- **WHEN** l'utente sceglie "Metto da parte" e salva
- **THEN** le percentuali diventano 50 / 20 / 30, l'app torna al mese e mostra il toast "Impostazioni salvate"

#### Scenario: Uscita senza salvare
- **WHEN** l'utente sceglie un modello e torna indietro senza salvare
- **THEN** le percentuali restano quelle di prima

#### Scenario: Percentuali già salvate
- **WHEN** l'utente aveva salvato 30 / 20 / 50
- **THEN** è scelto "Su misura" con quei valori, e il riepilogo del mese continua a usarli

#### Scenario: Barra del modello
- **WHEN** viene mostrato un modello
- **THEN** ha nome, descrizione, percentuali e una barra divisa nelle tre parti, con i colori dei bucket

#### Scenario: Lettura di un modello
- **WHEN** lo screen reader raggiunge "Equilibrio"
- **THEN** legge il nome, "Necessità 50%, Desideri 30%, Risparmio 20%", la descrizione e se è scelto

### Requirement: Percentuali su misura
Il sistema SHALL permettere con "Su misura" di cambiare Necessità e Desideri con due pulsanti, meno e più, a multipli di 5. Il Risparmio è la differenza fino a 100 e non si modifica.

#### Scenario: Un passo
- **WHEN** le percentuali sono 55 / 25 / 20 e l'utente tocca "Aumenta Necessità"
- **THEN** diventano 60 / 25 / 15

#### Scenario: Valore non multiplo di 5
- **WHEN** Necessità è 33 e l'utente la aumenta
- **THEN** diventa 35

#### Scenario: Limite
- **WHEN** il Risparmio è 0
- **THEN** i pulsanti per aumentare Necessità e Desideri sono annunciati come disattivati e non fanno nulla

#### Scenario: Annuncio
- **WHEN** l'utente cambia una percentuale
- **THEN** lo screen reader annuncia solo il nuovo valore di quella percentuale
