# Proposal

## Why

Oggi le categorie sono solo testo: nell'elenco movimenti e nella vista Categorie si riconoscono leggendo il nome, riga per riga. Un'icona per categoria permette di trovare a colpo d'occhio una spesa o una categoria. È il terzo blocco della 0.6.0.

## What Changes

- Ogni categoria, di spesa e di entrata, ha un'icona Phosphor fissa, definita insieme a `id` e `name` in `src/config/categories.ts`.
- Elenco movimenti: l'icona della categoria compare a sinistra di ogni riga, come *leading icon* di Material, prima di categoria e descrizione.
- Vista Categorie: l'icona compare prima del nome della categoria, sulla riga sopra la barra.
- Form del movimento: quando una categoria è scelta, la sua icona compare dentro il campo, a sinistra del nome. Per avere le icone anche nelle voci della lista, il `<select>` nativo non basta: si prova prima sul telefono un select fatto con Base UI (`@base-ui/react`). La strada si sceglie dopo la prova:
  - **Base UI**, se il prototipo supera i criteri di accessibilità con TalkBack: icona nelle voci e nel campo, gruppi per bucket, tasto Indietro che chiude la lista.
  - **Select nativo**, se il prototipo non li supera: icona solo nel campo chiuso, voci solo testo.
- Le icone sono decorative: il nome della categoria resta scritto accanto e lo screen reader legge solo quello.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `monthly-overview`: il requisito "Elenco movimenti" aggiunge l'icona della categoria a sinistra di ogni riga.
- `category-breakdown`: il requisito "Ripartizione per categoria" aggiunge l'icona prima del nome della categoria.
- `navigation`: con la strada A, il tasto Indietro con la lista del menu aperta chiude solo la lista.
- `transactions`: nuovo scenario con l'icona della categoria scelta dentro il campo. Se vince Base UI, cambia anche lo scenario "Scelta della categoria": menu del design system con le icone nelle voci, al posto del menu nativo.

## Impact

- `src/config/categories.ts`: campo `icon` nelle categorie e mappa `CATEGORY_ICON` accanto a `CATEGORY_NAME`.
- `src/features/month/MonthScreen.tsx`, `src/features/month/CategoryBreakdown.tsx`, `src/features/transactions/TransactionForm.tsx`: mostrano l'icona.
- Test di categorie, elenco, ripartizione e form.
- Solo con Base UI: nuova dipendenza `@base-ui/react`, nuovo componente del select, `src/lib/backButton.ts` che chiude anche la lista aperta, test del form riscritti per il nuovo select.
- `openspec/design.md`: sezioni "Categorie", "Icone" (icone delle categorie) e "Regole per i grafici" (l'icona accanto al nome nella ripartizione). Con Base UI anche "Stack", "Tasto Indietro" e la scelta del select in "Categorie".
- `README.md`: le icone sono una novità visibile.
- Le icone vengono da `@phosphor-icons/react`, che c'è già. Nessun cambio al modello dati né al backup, perché l'icona si ricava dall'`id`.
- Il dialog con Base UI resta fuori da questo change: si valuta in `talkback-dialog`.
