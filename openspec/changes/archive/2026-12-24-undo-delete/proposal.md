# Proposal

## Why

Chi elimina un movimento per sbaglio deve riscriverlo a memoria. La conferma riduce gli errori ma non li corregge. "Annulla" nel messaggio "Movimento eliminato" li corregge con un tocco.

## What Changes

- Il toast "Movimento eliminato" ha "Annulla", che rimette il movimento com'era, e una ✕ per chiuderlo.
- Il toast non scade: resta finché l'utente lo chiude, annulla o passa ad altro. Un tempo limite escluderebbe chi è lento o usa TalkBack (WCAG 2.2.1).
- La conferma prima di eliminare resta.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `transactions`: eliminazione annullabile.
- `user-messages`: toast con un'azione.

## Impact

- `src/App.tsx`, `src/features/transactions/TransactionForm.tsx`, `src/features/month/MonthScreen.tsx`, `src/components/Tabs.tsx`, `src/components/Toaster.tsx`.
- `openspec/design.md`, `README.md`.
