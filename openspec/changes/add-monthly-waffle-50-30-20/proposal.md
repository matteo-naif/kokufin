# Proposal

## Why

Oggi il riepilogo del mese mostra tre barre separate, una per bucket, ognuna con la sua tacca. Per capire se uno sforamento di Essenziali sta mangiando il budget di Piacere o i risparmi bisogna sommare a mente le righe sotto le barre. Un waffle 10×10, dove le 100 caselle sono le entrate del mese, mostra in una sola figura quanto è stato speso, dove è andato e quanto resta. Mostra anche lo sforamento di una zona che finisce nella zona successiva.

## What Changes

- **BREAKING (interfaccia)** Il waffle prende il posto delle tre barre dei bucket sopra le tab. Resta fuori dalle tab, sempre visibile. È l'unica visualizzazione della regola nel dettaglio del mese.
- Griglia dle 100 caselle: 1 casella = entrate del mese ÷ 100. Tre zone, nell'ordine Necessità, Desideri, Risparmio. Ogni zona ha tante caselle quanto vale la sua percentuale delle impostazioni. Ogni zona comincia su una riga nuova: con percentuali multiple di 10 (per esempio 50/30/20) le zone formano la griglia 10×10.
- Riempimento esatto, senza arrotondare: la spesa di una zona occupa tante caselle quanto vale spesa ÷ valore di una casella, e l'ultima casella si riempie da sinistra in proporzione. Gli importi scritti vengono sempre dai dati, mai dal numero di caselle.
- Sforamento a cascata: le caselle di una zona oltre il suo budget occupano le prime caselle libere delle zone successive, disegnate a righe diagonali. Quando le zone successive sono piene, prendono le prime caselle libere dall'inizio della griglia (decisione del 2026-12-14).
- Spese oltre le entrate: sezione "Oltre le entrate" sotto la griglia, con al massimo una riga di 10 caselle rosse e il testo "+X € oltre le entrate".
- Testi di stato sotto ogni zona ("Restano X €", "X € oltre il 50%", "Zona risparmio intatta" o "intaccata di X €"). A mese chiuso la zona Risparmio dice il risparmio e se l'obiettivo è raggiunto.
- **Mese chiuso**: un mese è chiuso dal giorno dopo il suo ultimo giorno. Salvare un movimento con la data in un mese chiuso mostra il toast "Movimento salvato. Mese aggiornato: <mese anno>".
- Mese senza entrate: griglia vuota a bordo tratteggiato, il totale delle spese registrate e il pulsante "Aggiungi entrata", che apre il form del movimento con il tipo Entrata già scelto. Nessuna stima dal mese precedente.
- Un'entrata aggiunta a metà mese ricalcola il valore della casella. Le caselle cambiano con una transizione breve, senza animazione se la riduzione delle animazioni è attiva.
- **BREAKING (testi)** I bucket si chiamano "Necessità", "Desideri" e "Risparmio" in tutta l'app: waffle, gruppi del menu delle categorie, sezioni della vista Categorie, campi delle Preferenze. Gli `id` nel codice restano `essentials`, `pleasure` e `savings`.
- Le percentuali restano modificabili nelle Preferenze. Il default diventa 50 / 30 / 20 (era 30 / 20 / 50). Chi ha già salvato le impostazioni mantiene le sue percentuali.
- Colori del waffle come token del tema, con i valori per il tema chiaro e per il tema scuro.
- Le zone e le caselle non reagiscono al tocco (decisione del 2026-12-14).

## Capabilities

### New Capabilities

Nessuna. Il waffle sostituisce le barre del riepilogo del mese, quindi i suoi requisiti stanno in `monthly-overview`.

### Modified Capabilities

- `monthly-overview`: il requisito "Riepilogo del mese" è rimosso, perché i suoi scenari descrivono le barre. Al suo posto c'è "Riepilogo del mese con il waffle", che riprende gli scenari di navigazione così come sono. Nuovi requisiti per zone, riempimento, cascata, spese oltre le entrate, testi di stato, mese chiuso, mese senza entrate, aggiornamento delle entrate, colori e accessibilità del waffle. Cambiano anche "Viste del mese" e "Separatore delle migliaia", che nominano le barre.
- `category-breakdown`: le sezioni si chiamano "Necessità" e "Desideri".
- `transactions`: i gruppi del menu delle categorie hanno i nomi nuovi. Nuovi requisiti per il toast "Mese aggiornato" e per il form che si apre con il tipo Entrata.
- `settings`: etichette dei campi con i nomi nuovi e default 50 / 30 / 20.
- `accessibility`: lo scenario sullo sforamento parla delle zone. "Contenuto robusto" è sostituito da "Nome, ruolo e valore esposti", con lo scenario "Zone del waffle" al posto di "Barre dei bucket".

## Impact

- Codice: `src/features/month/` (nuovo `waffle.ts` con la funzione pura di assegnazione delle caselle e nuovo componente `MonthWaffle.tsx`, `MonthScreen.tsx` senza le barre, `summary.ts`), `src/config/categories.ts` (nomi in `BUCKETS`), `src/data/db.ts` (`DEFAULT_SETTINGS`), `src/features/transactions/TransactionForm.tsx` (toast e tipo iniziale), `src/index.css` (token del waffle), `src/lib/dates.ts` (`isMonthClosed`).
- Test: unit test di `waffle.ts`, test di componente e screenshot dei casi limite. Si aggiornano i test che cercano i vecchi nomi dei bucket.
- Nuove dipendenze di sviluppo per gli screenshot: `@vitest/browser-playwright` e Playwright (Chromium), con lo script `npm run test:screenshots`. Non entrano nell'APK.
- Nessun cambio al modello dei dati salvati né al formato del backup: `idealPct` resta con le stesse chiavi.
- Ipotesi registrate:
  - L'app non ha spese ricorrenti: ogni spesa registrata entra nella griglia. La regola "le ricorrenti contano solo quando pagate" vale già.
  - I rimborsi sono già una categoria di entrata (`refunds`), quindi contano come entrata senza modifiche.
  - Il tema scuro non esiste ancora (change `dark-theme` della 0.7.0). Questo change definisce i token scuri del waffle. Li attiva il change `dark-theme`.
  - Il mese del waffle è il titolo della schermata, che sta subito sopra: non si ripete nel waffle.
- `openspec/design.md`: sezioni "Modello dati" (default), "Calcolo ideale e stato dei bucket" (riscritta per il waffle), "Design system" (token e terzo uso del rosso), "Regole per i grafici" (il waffle come eccezione motivata alle regole 1 e 6), "Icone" (`WarningIcon` anche nel waffle).
- `README.md`: tabella dei bucket con i nomi e il default nuovi, descrizione del riepilogo del mese.
- Roadmap: il change va aggiunto a `openspec/roadmap.md`, nella release che sceglie l'utente.
