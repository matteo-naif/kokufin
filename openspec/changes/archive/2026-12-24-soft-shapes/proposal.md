# Proposal

## Why

Il nuovo aspetto dell'app, provato nel prototipo della 0.8.0, ha forme morbide: pulsanti a pillola, campi e riquadri con angoli da 12 px, dialog da 28 px. Oggi il design system prescrive un solo raggio di 4 px, e i colori dei testi sui pulsanti pieni sono scritti nei componenti (`text-white`): con il tema scuro non funzionerebbero. Questo change prepara la base su cui poggiano gli altri change della release.

## What Changes

- Raggi per ruolo al posto del raggio unico: pillola per pulsanti, segmented button e barre; 12 px per campi, menu, riquadri, celle e toast; 28 px per i dialog; 16 px per il "+".
- Token nuovi per ruoli che oggi mancano: testo sui fondi pieni, testo terziario, superfici di dialog e barra, velo dietro i dialog. Per ora hanno solo il valore del tema chiaro.
- Nessun cambio di comportamento.

## Capabilities

### New Capabilities

- `appearance`: forme e colori comuni a tutta l'app. Il change `dark-theme` ci aggiungerà il tema.

### Modified Capabilities

Nessuna.

## Impact

- `src/index.css`, `src/components/styles.ts` e ogni componente che usa `rounded` o `text-white`.
- Screenshot di riferimento delle barre del mese.
- `openspec/design.md`: voce sul raggio unico, palette.
- Nessun cambio a dati o dipendenze.
