# Proposal

## Why

I controlli del mese sono in alto, lontani dal pollice, e occupano due righe dell'intestazione. "Aggiungi" copre gli importi con un'etichetta che dopo il primo uso non serve. Il prototipo della 0.8.0 li riunisce in basso, in una *floating toolbar* di Material 3 accanto al "+". L'audit WCAG 2.2 del 2026-12-24 ha aggiunto le regole su focus e annunci.

## What Changes

- In basso a sinistra una barra con mese precedente, "Vai al mese" (icona del calendario) e mese successivo. Se il mese mostrato non è quello corrente, c'è anche un pulsante con il mese corrente, per esempio "Dic".
- In basso a destra il "+", quadrato da 56 px, senza etichetta e sempre uguale: non si allarga e non si stringe più.
- L'intestazione contiene solo il titolo del mese, che non è più un pulsante, e l'ingranaggio. Scorrendo, il nome del mese resta fisso in alto, sopra le tab.
- **BREAKING** Frecce e swipe si fermano al mese corrente. I mesi futuri si aprono da "Vai al mese".
- Il focus non finisce mai sotto le fasce fisse e non va perso quando un pulsante sparisce.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `navigation`: la barra del mese sostituisce il FAB esteso.
- `monthly-overview`: cambio di mese, apertura di "Vai al mese", tab fisse sotto il nome del mese.
- `accessibility`: fasce fisse e focus dopo la scomparsa di un pulsante.
- `transactions`: nome del pulsante "+".

## Impact

- `src/features/month/MonthScreen.tsx` (intestazione, `AddFab`), nuovo `MonthToolbar.tsx`, `useMonthSwipe.ts`, `src/components/Tabs.tsx` (posizione sticky), `src/index.css` (`scroll-padding`), `Toaster.tsx` (distanza dal basso).
- `openspec/design.md`, `README.md`.
