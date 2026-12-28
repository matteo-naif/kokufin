# Tasks

## 1. Token scuri

- [x] 1.1 Aggiungere il blocco scuro in `src/index.css`; verificare che ogni token di colore di `@theme` abbia un valore scuro con un test che confronta i due elenchi
- [x] 1.2 Cercare colori fuori dai token con `grep -rnE "#[0-9a-fA-F]{3,6}|white|black" src --include=*.tsx`; correggere quelli rimasti
- [x] 1.3 Misurare i contrasti di tutte le coppie in uso nei due temi e annotarli in `openspec/design.md`

## 2. Scelta del tema

- [x] 2.1 Test e codice di `src/lib/theme.ts`: valore assente, salvataggio, `system` che segue il telefono anche mentre l'app è aperta
- [x] 2.2 Script in `index.html`; verificare nel browser che con la scelta "Scuro" il primo disegno sia già scuro
- [x] 2.3 Test e codice di `AppearanceScreen`, voce nell'indice e rotta in `App.tsx`, con ritorno all'indice; axe in entrambi i temi

## 3. Android

- [x] 3.1 Provare sul telefono che "Sistema" segua il tema di Android dentro la WebView
- [x] 3.2 Stile delle barre di sistema a ogni cambio di tema; plugin `NightMode` per lo sfondo delle barre e lo splash, `windowBackground` in `values` e `values-night`, test che lo confronta con `--color-bg`

## 4. Backup

- [x] 4.1 Test: il file esportato non contiene il tema, e un ripristino non lo cambia

## 5. Screenshot e documentazione

- [x] 5.1 Aggiungere la versione scura agli screenshot esistenti e controllarli con l'utente
- [x] 5.2 `openspec/design.md` (palette scura, contrasti, `localStorage`), `README.md`

## 6. Verifica finale

- [x] 6.1 `npm run lint`, `npm run build`, `npm test`, `npm run test:screenshots` e `npx openspec validate dark-theme --strict` passano
- [x] 6.2 Sul telefono, in scuro: tutte le schermate, calendario, menu, errori, toast, dialog, contorno del focus con una tastiera

## Workflow follow-up

- Branch `feature/dark-theme` con `git flow feature start dark-theme`, da `develop`.
- A fine lavoro elencare i file toccati e proporre il messaggio di commit; nessun commit senza richiesta.
- `git flow feature finish dark-theme` solo su richiesta dell'utente.
- Archiviare il change dopo l'approvazione e segnarlo come "Fatto" in `openspec/roadmap.md`.
