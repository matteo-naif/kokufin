# accessibility Specification

## Purpose

Rende l'app usabile da tutti, anche con screen reader, tastiera e carattere ingrandito, con la conformità alle WCAG 2.2 livello AA su ogni schermata.

## Requirements

### Requirement: Conformità WCAG 2.2 AA
Il sistema SHALL rispettare le WCAG 2.2 livello AA in ogni schermata e componente. Una schermata o un componente non è completo finché i controlli di questa spec non passano.

#### Scenario: Nuova schermata
- **WHEN** viene aggiunta o modificata una schermata
- **THEN** i controlli di accessibilità elencati in `tasks.md` passano prima di considerarla finita

### Requirement: Contenuto percepibile
Il sistema SHALL presentare testo, controlli e grafici in modo percepibile senza dipendere dalla vista, dal colore o dalla dimensione dello schermo.

#### Scenario: Contrasto del testo
- **WHEN** viene mostrato del testo
- **THEN** il suo contrasto con lo sfondo è almeno 4,5:1 in entrambi i temi (3:1 per il testo grande, da 24 px, o da 19 px in grassetto)

#### Scenario: Contrasto dei componenti
- **WHEN** viene mostrato un bordo di campo, un'icona informativa, una barra o un indicatore di focus
- **THEN** il suo contrasto con lo sfondo adiacente è almeno 3:1 in entrambi i temi

#### Scenario: Informazione non affidata al colore
- **WHEN** Necessità o Desideri superano il loro budget
- **THEN** lo sforamento è comunicato da un testo ("oltre il budget"), da un'icona e dalle righe diagonali della barra, non dal colore

#### Scenario: Testo ingrandito
- **WHEN** la dimensione del carattere del telefono è al 200% o la larghezza è 320 px
- **THEN** il contenuto resta leggibile, senza testo tagliato o sovrapposto e senza scorrimento orizzontale

#### Scenario: Grafico per chi non lo vede
- **WHEN** vengono mostrati i movimenti o le spese per categoria
- **THEN** ogni riga è un elemento di un elenco `ul`, con tutti i valori in testo; icone e barre sono decorative e nascoste alle tecnologie assistive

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

### Requirement: Contenuto comprensibile
Il sistema SHALL rendere chiari etichette, errori e lingua.

#### Scenario: Etichette dei campi
- **WHEN** viene mostrato un campo di input
- **THEN** ha un'etichetta visibile collegata al campo, non solo un segnaposto

#### Scenario: Errore di validazione
- **WHEN** un campo non è valido (importo non valido, categoria mancante)
- **THEN** il messaggio è in testo, indica come correggere, è associato al campo ed è annunciato dallo screen reader

#### Scenario: Lingua
- **WHEN** l'app viene caricata
- **THEN** il documento dichiara `lang="it"`

### Requirement: Nome, ruolo e valore dei componenti
Il sistema SHALL esporre nome, ruolo e valore di ogni componente a screen reader e tecnologie assistive.

#### Scenario: Barre dei bucket
- **WHEN** vengono mostrate le barre del mese
- **THEN** per ogni bucket lo screen reader legge una frase con nome, quanto resta o quanto supera il budget, speso e budget; barre e tacche sono nascoste alle tecnologie assistive

#### Scenario: Struttura della pagina
- **WHEN** viene mostrata una schermata
- **THEN** ha un solo `h1`, una gerarchia di titoli senza salti e regioni semantiche (`main`, `nav`)

### Requirement: Pulsanti disattivati riconoscibili
Il sistema SHALL mostrare ogni pulsante disattivato con un aspetto diverso da quello attivo, in grigio, senza il colore della sua azione, e SHALL esporlo come disattivato alle tecnologie assistive.

#### Scenario: Conferma dopo il tocco
- **WHEN** l'utente tocca "Elimina" nella conferma "Eliminare questo movimento?" e l'eliminazione è in corso
- **THEN** il pulsante "Elimina" è grigio, senza rosso, e non risponde a un secondo tocco
- **AND** lo screen reader lo annuncia come disattivato

#### Scenario: Salvataggio in corso
- **WHEN** l'utente tocca "Salva" nel form del movimento e il salvataggio è in corso
- **THEN** il pulsante "Salva" è grigio, senza il marrone primario

#### Scenario: Pulsante con bordo disattivato
- **WHEN** un pulsante con bordo, come "Elimina" del form, è disattivato
- **THEN** bordo e testo sono grigi e lo sfondo resta quello della schermata

### Requirement: Titolo dei dialog letto una volta
Il sistema SHALL far leggere a TalkBack il titolo di un dialog una sola volta all'apertura.

#### Scenario: Apertura di una conferma
- **WHEN** si apre "Eliminare questo movimento?" con TalkBack attivo
- **THEN** TalkBack legge il titolo una volta e poi l'elemento a fuoco

#### Scenario: Apertura di Vai al mese
- **WHEN** si apre "Vai al mese" con TalkBack attivo
- **THEN** TalkBack legge "Vai al mese" una volta e poi il mese a fuoco
