# Proposal

## Why

Il waffle del mese (change `add-monthly-waffle-50-30-20`), provato con dati veri, rende la lettura più faticosa: per sapere quanto resta bisogna contare caselle, e lo sforamento a cascata sposta la spesa di una zona dentro un'altra. Si torna a una barra per bucket, con le correzioni emerse dalla revisione UX del 2026-12-17 (note e mockup in `openspec/roadmap.md` e `openspec/mockups/budget-bars/`).

## What Changes

- **BREAKING** Il waffle sparisce dal dettaglio del mese. Al suo posto: la riga Entrate e tre righe, Necessità, Desideri e Risparmio, ognuna con nome, testo di stato, "speso / obiettivo" e una barra.
- Una sola scala per tutte le barre: il 100% della larghezza vale le entrate del mese. Ogni bucket ha un riquadro con bordo `#857768`, largo quanto il suo obiettivo (percentuale × entrate) e allineato a sinistra. Lo spazio vuoto nel riquadro è ciò che resta; la barra che esce dal riquadro è lo sforamento, o il risparmio oltre l'obiettivo.
- Una barra che supera le entrate si ferma al 100% e sfuma a destra. Niente tacca.
- Riempimento `#B07C52` per tutti e tre i bucket. Stato negativo: rosso Errore `#991B1B` a righe diagonali su tutta la barra. Risparmio negativo: riquadro vuoto con bordo rosso. Ogni stato negativo ha anche `WarningIcon` e un testo.
- Testi nuovi, uguali a mese aperto e a mese chiuso: "Restano Z", "Sforato di Z", "+Z sull'obiettivo", "Obiettivo raggiunto", "Mancano Z", "Hai speso Z più delle entrate". Spariscono "Rimasto finora", "Zona risparmio intatta/intaccata", "Risparmio Z" con "P% delle entrate", la sezione "Oltre le entrate" e "1 casella = X €".
- Mese senza entrate: "Nessuna entrata: obiettivi non calcolabili", solo l'importo speso per Necessità e Desideri, "Non calcolabile" per il Risparmio. Resta "Aggiungi entrata".
- Barre e riquadri nascosti alle tecnologie assistive, con una frase `sr-only` per riga. Transizione breve della larghezza, tolta con la riduzione delle animazioni.
- Il mese chiuso resta per il toast "Movimento salvato. Mese aggiornato: …", ma non cambia più i testi del riepilogo.
- Si tolgono `assignSquares`, lo sforamento a cascata e i token `--color-waffle-*`, che diventano token delle barre.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: i requisiti del waffle (da "Riepilogo del mese con il waffle" a "Waffle accessibile") lasciano il posto ai requisiti delle barre; "Viste del mese" e "Separatore delle migliaia" parlano delle barre invece del waffle; "Mese chiuso" non cambia più i testi.
- `accessibility`: lo scenario "Zone del waffle" diventa la frase per riga delle barre.
- `settings`: le percentuali decidono la larghezza dei riquadri, non il numero di caselle.
- `transactions`: "Nuova entrata dal waffle" e lo scenario dell'entrata in un mese chiuso parlano delle barre.

## Impact

- Codice: `src/features/month/MonthWaffle.tsx`, `waffle.ts` e i loro test escono; entrano un componente delle barre e un modulo di funzioni pure per i testi in `src/features/month/`. `MonthScreen.tsx` cambia l'import e non passa più `closed`. Token in `src/index.css`.
- Screenshot di riferimento in `src/features/month/__screenshots__/`: quelli del waffle si cancellano, quelli delle barre si generano.
- Documentazione: `openspec/design.md` (sezione "Waffle del mese", design system, "Stack", "Struttura del codice", "Icone", regole 1, 4 e 6 dei grafici), `README.md`.
- Nessun cambio a dati, backup o dipendenze.
