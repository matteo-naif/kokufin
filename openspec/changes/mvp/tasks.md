Ogni compito segue le regole di sviluppo di `design.md`: prima si scrive come verificarlo, poi si scrive il codice. L'accessibilità si controlla in ogni compito che crea o cambia interfaccia, non solo alla fine.

## 1. Progetto

- [x] 1.1 Creare il progetto `kokufin` con Vite + React + TypeScript + Tailwind
- [x] 1.2 Aggiungere i font (`@fontsource/space-mono`, `@fontsource/work-sans`) e i token del design system
- [x] 1.3 Attivare il plugin `jsx-a11y` di oxlint nel lint e `lang="it"` al documento

## 2. Dati

- [x] 2.1 Livello dati con Dexie, importi in centesimi, funzioni per mese, totali per bucket e per categoria
- [x] 2.2 `src/config/categories.ts` con categorie di spesa ed entrata

## 3. Schermate

- [x] 3.1 Schermata "Aggiungi / modifica movimento" (`specs/transactions`)
- [x] 3.2 Schermata mese: barre, stati, elenco movimenti, navigazione tra mesi (`specs/monthly-overview`)
- [x] 3.3 Schermata ripartizione per categoria: barre orizzontali ordinate, con etichette dirette e titolo con il messaggio, secondo `specs/category-breakdown` e le "Regole per i grafici" di `design.md`
- [x] 3.4 Impostazioni: percentuali (`specs/settings`) e interruttore "Suoni" (`specs/sounds`)
- [x] 3.5 Backup JSON, esporta e importa (`specs/backup`)
- [x] 3.6 Routing con wouter (indirizzi `#/`) e ritorno al mese con il tasto Indietro (`specs/navigation`)
- [x] 3.7 Impostazioni come indice con le sezioni Preferenze e Backup, ognuna con il proprio indirizzo (`specs/settings`, `specs/navigation`)
- [x] 3.8 Freccia indietro nell'intestazione delle viste secondarie al posto dei pulsanti Annulla (`specs/navigation`)
- [x] 3.9 Icone Phosphor al posto degli SVG disegnati a mano, secondo "Icone" di `design.md`
- [x] 3.10 FAB esteso "Aggiungi" in basso a destra nella schermata del mese, che si stringe scorrendo verso il basso, al posto del "+" nell'intestazione (`specs/navigation`, "Linee guida di interfaccia" di `design.md`)
- [x] 3.11 Ripartizione per categoria in una vista unica con le sezioni Essenziali e Piacere, una sola scala sulle spese del mese, senza la frase con la categoria più alta e senza percentuali (`specs/category-breakdown`, "Regole per i grafici" di `design.md`)
- [x] 3.12 Barre dei bucket sempre visibili sopra le tab "Movimenti" e "Categorie" (al posto di "Riepilogo"), con la riga delle tab sticky (`specs/monthly-overview`)
- [x] 3.13 Swipe orizzontale per cambiare mese, con il contenuto che segue il dito e scorre via, senza scorrimento con la riduzione delle animazioni (`specs/monthly-overview`)

## 4. Android

- [x] 4.1 Aggiungere Capacitor Android con `appName` "Kokufin" e `appId` `it.matteonaif.kokufin`
- [x] 4.2 Backup nell'APK (`specs/backup`): la WebView non supporta `navigator.share` con file né `<a download>`, quindi nell'app nativa (`Capacitor.isNativePlatform()`) "Esporta" apre la finestra di sistema "Salva con nome" tramite il plugin locale `SaveFile` (vedi "Plugin nativi" in `design.md`). Nel browser resta il comportamento attuale. Verificare sul telefono che "Esporta" permetta di scegliere la cartella e salvi il file, e che "Importa" apra il selettore di file
- [x] 4.3 Generare l'APK di debug
- [x] 4.4 Tasto Indietro nell'APK con `@capacitor/app` (vedi "Plugin nativi" in `design.md`, `specs/navigation`). Verificare sul telefono: Indietro dal form del movimento, dalle impostazioni e dalle loro sezioni torna alla vista madre; dal mese chiude l'app

## 5. Verifica

- [x] 5.1 Ogni scenario delle spec passa (test o controllo manuale descritto)
- [x] 5.2 Uso con tastiera numerica su telefono
- [x] 5.3 Nessuna violazione del lint `jsx-a11y` (oxlint) e della scansione `axe` su ogni schermata
- [x] 5.4 Contrasti misurati con uno strumento (testo 4,5:1, componenti e grafici 3:1)
- [x] 5.5 Navigazione completa solo con tastiera, con focus visibile
- [x] 5.6 Prova manuale con TalkBack su telefono, su tutte le schermate
- [x] 5.7 Carattere al 200% e larghezza 320 px senza perdite di contenuto

## 6. Minori

- [x] 6.1 Suoni dei pulsanti di azione da Interface Sounds di Kenney (CC0, nessun credito richiesto), inclusi nell'app per l'uso offline e riprodotti solo se attivi (`specs/sounds`). Scartato https://buttons.joshwcomeau.com/: licenza MIT con obbligo di includere la nota di copyright e libreria più pesante (howler, sprite da 85–217 KB)
- [x] 6.2 Ordine dei campi in "Aggiungi / modifica movimento" (`specs/transactions`): importo, tipo, categoria, data, nota. L'importo si scrive sempre e va per primo, con il focus già sul campo per un movimento nuovo. Il tipo sta subito prima della categoria, che dipende da lui. Scartato "tipo, categoria, importo": l'importo finiva sotto i 13 chip, fuori dallo schermo sui telefoni piccoli. Dopo la prova con TalkBack i chip sono diventati un select nativo (vedi `design.md`, "Categorie")
- [x] 6.3 Terminologia: un solo termine, "movimento", in tutti i testi e nelle spec. Prima la schermata del mese diceva "Movimenti" e il form e i messaggi "transazione". "Movimento" è la parola delle app bancarie italiane ed è meno tecnica. Gli identificatori del codice restano `Transaction`, `transactions`
- [x] 6.4 Icona dell'app e splash screen nell'APK, al posto di quelle predefinite di Capacitor: icona adattiva Android (primo piano e sfondo) e splash con il colore di sfondo del design system e l'icona al centro, coerenti con palette e font. Verificare sul telefono l'icona nel launcher con maschere di forma diverse e lo splash all'avvio a freddo
