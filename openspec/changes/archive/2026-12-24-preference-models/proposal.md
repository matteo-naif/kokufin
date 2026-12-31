# Proposal

## Why

Le Preferenze chiedono tre numeri che devono fare 100: è un calcolo a mente, con un errore se la somma non torna. Chi non ha un'idea precisa non sa da dove partire. Tre modelli pronti rispondono alla domanda vera, "Che mese vuoi?".

## What Changes

- Tre modelli da scegliere con un tocco: Equilibrio 50 / 30 / 20, Casa al primo posto 60 / 20 / 20, Metto da parte 50 / 20 / 30. Ognuno ha una barra che mostra la divisione.
- "Su misura" apre due regolatori, Necessità e Desideri, a passi di 5. Il Risparmio è quello che resta.
- **BREAKING** Spariscono i tre campi numerici, il totale e l'errore sulla somma: la somma è sempre 100.
- Le percentuali già salvate restano. Se non corrispondono a un modello si aprono in "Su misura".
- I suoni diventano una sezione a sé, con il titolo "Suoni", una riga che spiega cosa fanno e l'interruttore "Suoni al tocco". Prima l'interruttore stava sotto i campi delle percentuali, senza titolo.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `settings`: scelta della divisione delle entrate.
- `user-messages`: non c'è più un errore di gruppo.
- `accessibility`: esempio dell'errore di validazione.
- `sounds`: sezione "Suoni" e nome dell'interruttore.

## Impact

- `src/features/settings/PreferencesScreen.tsx` e i suoi test.
- `openspec/design.md` e `README.md`.
- Nessun cambio al modello dati né al backup.
