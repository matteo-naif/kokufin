# Proposal

## Why

Nell'elenco la categoria si riconosce solo dall'icona quando c'è una descrizione, e niente dice se la spesa è Necessità o Desideri. Nella vista Categorie le barre ripetono l'ordine dell'elenco e obbligano a sommare a mente per sapere quanto pesa una voce.

## What Changes

- Ogni icona di categoria sta in un cerchio con il colore del bucket: marrone scuro per Necessità, chiaro per Desideri, verde per le entrate.
- Nell'elenco movimenti il nome della categoria torna visibile, piccolo, sotto la descrizione.
- **BREAKING** La vista Categorie diventa una classifica unica: "Hai speso X", poi le categorie dalla più alta con importo e percentuale. Le barre spariscono. Se ne vedono cinque; le altre si aprono con un tocco.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: righe dell'elenco movimenti.
- `category-breakdown`: classifica al posto delle barre.
- `appearance`: colore dei bucket.
- `accessibility`: scenario sul grafico di ripartizione.

## Impact

- `src/components/CategoryIcon.tsx`, `src/features/month/MonthScreen.tsx`, `CategoryBreakdown.tsx`, `summary.ts`, `src/features/transactions/CategorySelect.tsx`.
- `openspec/design.md`: sezione "Categorie" e regole 1–5 dei grafici. `README.md`.
