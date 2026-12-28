# Proposal

## Why

Di sera lo sfondo bianco abbaglia, e chi tiene il telefono sul tema scuro si aspetta che l'app lo segua. I colori sono già token con il nome del ruolo (`soft-shapes`): basta un secondo valore per ognuno.

## What Changes

- Tema scuro completo, con contrasti WCAG AA misurati.
- Pagina "Aspetto" nelle impostazioni: Sistema (predefinito), Chiaro, Scuro. La scelta si applica al tocco.
- Barre di sistema di Android e splash coerenti con il tema.
- Il tema riguarda il telefono, non i dati: non entra nel backup.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `appearance`: tema.
- `settings`: voce "Aspetto" nell'indice.
- `navigation`: indirizzo e ritorno della nuova pagina.
- `accessibility`: contrasti in entrambi i temi.

## Impact

- `src/index.css`, `index.html`, nuovo `src/lib/theme.ts`, nuovo `src/features/settings/AppearanceScreen.tsx`, `SettingsScreen.tsx`, `App.tsx`.
- Nuovo plugin locale `NightModePlugin.java`, `MainActivity.java`, `values/styles.xml`, `values/colors.xml` e `values-night/colors.xml`.
- Screenshot di riferimento anche in scuro. `openspec/design.md`, `README.md`.
- Nessuna dipendenza nuova: `SystemBars` è in `@capacitor/core` dalla versione 8.
