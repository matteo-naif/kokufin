# Proposal

## Why

Nelle impostazioni ci sono due modi di salvare: "Aspetto" applica la scelta al tocco, "Preferenze" chiede "Salva" e torna al mese. Chi spegne i suoni e torna indietro perde la scelta senza accorgersene. Con la 0.8.0 le due pagine escono insieme, quindi si uniformano prima della release.

## What Changes

- In Preferenze modelli, regolatori e interruttore dei suoni si salvano al tocco, come in "Aspetto".
- **BREAKING** Spariscono il pulsante "Salva" e il toast "Impostazioni salvate". Dopo una scelta si resta nella pagina; si esce con Indietro, che porta all'indice delle impostazioni.
- "Su misura" ricorda i suoi valori finché la pagina è aperta: chi prova un modello può tornare alle proprie percentuali.
- Il requisito "Suoni dei pulsanti" si accorcia: i dettagli sui file audio passano in `openspec/design.md`. Il comportamento non cambia e `openspec validate --specs --strict` torna a passare.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `settings`: la divisione delle entrate vale al tocco e "Su misura" ricorda i suoi valori.
- `sounds`: l'interruttore vale al tocco; testo più corto per "Suoni dei pulsanti".
- `navigation`: le preferenze non riportano più al mese dopo il salvataggio.

## Impact

- `src/features/settings/PreferencesScreen.tsx`, `src/App.tsx` e i loro test.
- `openspec/design.md` e `README.md`.
- Nessun cambio al modello dati, al backup o alle dipendenze: react-hook-form resta per il form del movimento.
