# Proposal

## Why

Il riepilogo di oggi mette sullo stesso piano tre barre, tre testi di stato e tre coppie "speso / obiettivo". La domanda di chi apre l'app è una sola: quanto posso ancora spendere? Le esplorazioni nel prototipo hanno portato alla variante "Quanto resta": un numero grande per Necessità e Desideri, la barra sotto, il Risparmio in un riquadro a parte.

## What Changes

- **BREAKING** Per Necessità e Desideri il dato principale è quanto resta, in grande a destra, con "da spendere" (mese aperto) o "non spesi" (mese chiuso). Oltre il budget il numero è l'eccesso, in rosso, con icona di avviso e "oltre il budget".
- La barra vale sempre le entrate del mese. Una tacca segna il budget e sostituisce il riquadro. Solo la parte oltre la tacca è a righe rosse.
- Necessità usa il marrone scuro, Desideri quello chiaro: gli stessi colori poi distinguono i due bucket nel resto dell'app.
- Sotto la barra "Spesi X su Y". Se le entrate rimaste non coprono il budget rimasto, una nota lo spiega.
- Il Risparmio non ha più la barra: è un riquadro con importo e testo di stato.
- Senza entrate, il pulsante "Aggiungi entrata" sta nel riquadro del Risparmio.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: i requisiti delle barre con il riquadro lasciano il posto a "Quanto resta"; il cambio di mese diventa un requisito a sé, senza modifiche di comportamento.
- `accessibility`: frase letta per ogni bucket e segnali dello sforamento.
- `settings`: le percentuali decidono la posizione della tacca.

## Impact

- `src/features/month/MonthBars.tsx` e `bars.ts` con i loro test diventano `MonthBudget.tsx` e `budget.ts`.
- `src/index.css`: token `--color-bar-*`.
- Screenshot di riferimento, `openspec/design.md`, `README.md`.
