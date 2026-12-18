# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Nuova entrata dal waffle`
- TO: `### Requirement: Nuova entrata dal riepilogo del mese`

## MODIFIED Requirements

### Requirement: Movimento in un mese chiuso
Il sistema SHALL avvisare quando un movimento salvato, nuovo o modificato, ha la data in un mese chiuso (un mese è chiuso dal giorno dopo il suo ultimo giorno). Il toast di successo dice "Movimento salvato. Mese aggiornato: <mese anno>" al posto di "Movimento salvato", e il riepilogo di quel mese include il movimento.

#### Scenario: Spesa inserita dopo la chiusura
- **WHEN** oggi è il 14 dicembre 2026 e l'utente salva una spesa datata 28 novembre 2026
- **THEN** compare il toast di successo "Movimento salvato. Mese aggiornato: novembre 2026", annunciato dallo screen reader

#### Scenario: Entrata inserita dopo la chiusura
- **WHEN** oggi è il 14 dicembre 2026 e l'utente salva un'entrata datata 30 novembre 2026
- **THEN** compare lo stesso toast, e le barre di novembre ricalcolano scala e obiettivi

#### Scenario: Movimento nel mese aperto
- **WHEN** l'utente salva un movimento datato nel mese corrente
- **THEN** il toast dice solo "Movimento salvato"

### Requirement: Nuova entrata dal riepilogo del mese
Il sistema SHALL aprire il form del nuovo movimento con il tipo "Entrata" già scelto quando l'utente tocca "Aggiungi entrata" nel riepilogo di un mese senza entrate. Il form resta quello di sempre: tipo, categoria e data si possono cambiare.

#### Scenario: Form con il tipo Entrata
- **WHEN** l'utente tocca "Aggiungi entrata"
- **THEN** si apre il form del nuovo movimento con il segmento "Entrata" scelto, il menu delle categorie con le sole categorie delle entrate e il focus sul campo importo

#### Scenario: Pulsante Aggiungi in basso
- **WHEN** l'utente tocca il FAB "Aggiungi"
- **THEN** il form si apre con il tipo "Spesa", come prima
