## Nome e identità

- Nome: **Kokufin**. Koku è l'antica unità giapponese corrispondente al riso che sfama una persona per un anno, usata qui come idea di "quanto basta". Fin sta per finanza.
- Nome del progetto e del pacchetto: `kokufin`. In Capacitor: `appName` "Kokufin", `appId` `it.matteonaif.kokufin`.
- Esistono altri prodotti finanziari chiamati Koku: un'app per Mac e iPhone, una fintech di Singapore e uno strumento open source da terminale. Per un APK installato a mano non è un problema. Prima di una eventuale pubblicazione vanno ricontrollati marchi, domini e store.

## Regole di sviluppo

Queste regole derivano dalla skill `andrej-karpathy-skills` (https://github.com/multica-ai/andrej-karpathy-skills), pensata per ridurre gli errori più comuni degli LLM nella scrittura di codice. Valgono per ogni modifica al codice di Kokufin. Privilegiano la cautela sulla velocità: per interventi banali (un refuso, una riga ovvia) basta il buon senso.

1. **Pensare prima di programmare.** Dichiarare le assunzioni. Se ci sono più interpretazioni, presentarle invece di sceglierne una in silenzio. Se esiste una soluzione più semplice, dirlo. Se qualcosa non è chiaro, fermarsi e chiedere.
2. **Semplicità prima di tutto.** Scrivere il codice minimo che soddisfa la spec. Niente funzionalità, astrazioni o configurabilità non richieste, e niente gestione di errori per scenari impossibili. Se 200 righe possono diventare 50, si riscrivono.
3. **Modifiche chirurgiche.** Toccare solo ciò che serve alla richiesta. Non migliorare né riformattare il codice vicino, non rifattorizzare ciò che funziona, rispettare lo stile esistente. Il codice morto preesistente si segnala, non si elimina. Gli import e le funzioni resi inutili dalla propria modifica si rimuovono. Ogni riga modificata deve risalire alla richiesta.
4. **Esecuzione guidata da obiettivi verificabili.** Prima di scrivere codice si definisce come si verifica il risultato. Gli scenari WHEN/THEN delle spec sono i criteri di successo: ogni scenario diventa un test o un controllo manuale descritto. Per un bug si scrive prima un test che lo riproduce. Per un compito in più passi si scrive un piano breve con una verifica per passo.

### README

`README.md` presenta il progetto a chi arriva sulla repository e non lo conosce. Quando una modifica aggiunge, toglie o cambia in modo visibile una funzione dell'app, oppure cambia comandi, requisiti o installazione, nella stessa feature si aggiorna anche il README. Le modifiche interne, che l'utente e chi sviluppa non notano, non lo richiedono.

## Stack

- Vite + React + TypeScript + Tailwind.
- Dexie (IndexedDB) per i dati locali.
- react-hook-form per la gestione dei form.
- Base UI (`@base-ui/react`, componenti senza stile) per il menu a tendina delle categorie, l'unico che ha bisogno di icone nelle voci, per il popover del campo Data e per i dialog modali (vedi "Accessibilità"). Gli stili sono le classi Tailwind del design system.
- react-day-picker per il calendario del campo Data, dentro il popover di Base UI, come nel Date Picker di shadcn. Senza il suo foglio di stile: solo `classNames` con le classi del design system. Testi ed etichette accessibili vengono dal locale `it` del pacchetto.
- wouter per il routing, con indirizzi nella forma `#/` (`useHashLocation`): l'APK carica l'app da file locali, senza un server che risponda agli altri percorsi. Serve soprattutto al tasto Indietro di Android, che segue la cronologia della WebView grazie a `@capacitor/app` (vedi "Plugin nativi").
- sonner per i toast di conferma, con lo stile del design system (classi Tailwind, testi in `rem`). Gli errori di validazione non vanno nei toast: restano scritti accanto ai campi. I toast si chiudono con uno swipe a sinistra, a destra o in basso (`swipeDirections`): per `bottom-center` sonner accetterebbe solo il basso, che l'utente non scopre. Un toast con un'azione non scade (vedi "Toast con un'azione").
- Barre orizzontali in HTML e CSS per le barre del mese e i mini-grafici di "Vai al mese". Nessuna libreria di grafici: Recharts non serve più.
- Capacitor per generare un APK da installare a mano, senza pubblicare online.
- Vitest per i test, in due progetti (`vite.config.ts`): `unit`, su Node e jsdom, per tutti i test (`npm test`); `browser`, in Chromium con Playwright (`@vitest/browser-playwright`), per gli screenshot dei file `*.browser.test.tsx` (`npm run test:screenshots`). Gli screenshot di riferimento stanno in `__screenshots__/` accanto ai test. Playwright e Chromium servono solo in sviluppo e non entrano nell'APK.
- Font inclusi nell'app con `@fontsource/space-mono` e `@fontsource/work-sans`, così funzionano offline.
- Icone dal pacchetto `@phosphor-icons/react`: nel bundle entrano solo le icone importate, quindi funzionano offline.
- Suoni dei pulsanti dal pacchetto Interface Sounds di Kenney (https://kenney.nl/assets/interface-sounds), in licenza CC0: nessun credito obbligatorio. I file OGG scelti, `click_002` per "+", `confirmation_001` per Salva e `drop_002` per Elimina (pochi KB l'uno), sono in `public/sounds/`, che Vite copia in `dist/`, quindi funzionano offline. Li riproduce `playSound` (`src/lib/sound.ts`) con un `HTMLAudioElement` per suono, senza librerie. `playSound` non legge le impostazioni: il controllo di `soundsEnabled` lo fa chi chiama, così `lib/` resta senza accesso ai dati. Se la WebView rifiuta la riproduzione il suono si perde e l'azione prosegue.

## Plugin nativi

### Tasto Indietro

Senza plugin il tasto Indietro di Android chiude l'activity, quindi l'app, da qualunque vista: Capacitor da solo non segue la cronologia della WebView. Il plugin ufficiale `@capacitor/app` intercetta il tasto. Senza listener torna indietro nella WebView, ma quando la cronologia è vuota non fa nulla e l'app non si chiude più. Per questo `main.tsx` registra un listener `backButton`: con cronologia esegue `history.back()`, così wouter riceve l'evento come per il tasto del browser; senza cronologia (la schermata del mese) chiude l'app con `exitApp()`. Se è aperta la lista di un menu a tendina (`role="listbox"` con `data-open`) o il calendario del campo Data (il popup del popover di Base UI, un `div` con `role="dialog"` e `data-open`), prima di tutto lo chiude con un Esc all'elemento con il focus, che Base UI gestisce. Conta solo il popup aperto: dopo la prima apertura Base UI lo lascia nel DOM con `data-closed`, e senza questo controllo Indietro manderebbe Esc all'infinito e non tornerebbe più al mese. Lo stesso vale per i dialog (`ModalDialog`), anche loro popup di Base UI. In tutti i casi si ferma lì: su Android Indietro chiude prima ciò che sta sopra. La logica è in `src/lib/backButton.ts`, così si può testare. Nel browser l'evento non scatta.

### Esporta

Nell'APK la WebView non supporta `navigator.share` con file né `<a download>`, quindi "Esporta" non può usare il percorso del browser.

- "Esporta" apre la finestra di sistema "Salva con nome" (Storage Access Framework, `ACTION_CREATE_DOCUMENT`) con il nome del file già compilato. L'utente sceglie la cartella (Download, Documenti, Drive…) e ritrova il file. Non servono permessi di memoria.
- Il foglio di condivisione (`@capacitor/share`) è stato scartato: serve a mandare il file a un'altra app, e il salvataggio sul telefono compare solo se un'app lo offre. Scrivere in automatico in Download con `@capacitor/filesystem` neppure: da Android 11 la memoria condivisa ha regole più strette e l'utente non sa dove finisce il file.
- Nessun plugin ufficiale di Capacitor apre questa finestra, quindi c'è un plugin locale: `SaveFilePlugin.java` in `android/app/src/main/java/it/matteonaif/kokufin/`, registrato in `MainActivity`. Il metodo `save({ name, data })` scrive il testo nel file scelto e risponde `{ saved: true }`, oppure `{ saved: false }` se l'utente chiude la finestra. Il lato TypeScript è `src/features/backup/saveFile.ts`.
- "Esporta e cancella" (change `reset-data`, 0.8.0) cancella i movimenti solo se `exportData` risponde che il file è stato salvato o condiviso. Con il download del browser l'esito non si può sapere e vale come salvato. Dopo la cancellazione il toast non ha "Annulla": la rete di sicurezza è il backup.

## Generazione dell'APK

`npm run apk` esegue la build web, sincronizza il progetto Android (`cap sync android`), compila l'APK di debug con Gradle e lo copia in `apk/kokufin-<versione>-debug.apk` (per esempio `apk/kokufin-0.1.0-debug.apk`), nella root del progetto. La cartella `apk/` è esclusa da git.

La versione ha una sola fonte, `version` in `package.json`. `android/app/build.gradle` la legge da lì: `versionName` è la versione stessa, `versionCode` è major×10000 + minor×100 + patch (0.1.0 diventa 100). Android rifiuta di installare un APK con `versionCode` più basso di quello installato: così cresce da solo a ogni release, senza toccare Gradle. Tra una release e l'altra gli APK hanno la stessa versione e si sovrascrivono.

Requisiti, installati con Homebrew su macOS:

- JDK 21: `brew install openjdk@21`. Capacitor 8 richiede Java 21.
- Android SDK: `brew install --cask android-commandlinetools`, poi `sdkmanager --licenses` e `sdkmanager "platforms;android-36" "build-tools;36.0.0" "platform-tools"`. La versione della piattaforma è il `compileSdkVersion` di `android/variables.gradle`: se cambia, va installata quella nuova.
- Variabili d'ambiente, per esempio in `~/.zshrc`:

  ```sh
  export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
  export PATH=/opt/homebrew/opt/openjdk@21/bin:$PATH
  export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
  ```

In alternativa basta Android Studio, che include JDK e SDK: in quel caso `JAVA_HOME` è `/Applications/Android Studio.app/Contents/jbr/Contents/Home` e `ANDROID_HOME` è `~/Library/Android/sdk`.

### APK nelle release

A ogni tag `X.Y.Z` senza prefisso il workflow `.github/workflows/release.yml` genera l'APK e lo allega alla release su GitHub (change `demo-release`, 0.8.0). Prima controlla che il tag sia uguale a `version` di `package.json`, poi esegue lint, test e `npm run apk`. Se un passo fallisce la release non si crea.

- Tutti gli APK hanno la stessa chiave di firma: Android rifiuta un aggiornamento firmato con una chiave diversa, e disinstallare l'app cancella i dati. Un runner di GitHub creerebbe ogni volta una chiave nuova. Il workflow ricrea quindi `debug.keystore` dal segreto `DEBUG_KEYSTORE_BASE64`, che contiene `~/.android/debug.keystore` del computer che ha generato i primi APK. Se il segreto manca il workflow si ferma.
- `ANDROID_USER_HOME` indica a Gradle la cartella della chiave: sui runner la variabile `XDG_CONFIG_HOME` potrebbe spostarla.
- La chiave non va nel repository. Chi la perde non può più aggiornare l'app installata: va conservata una copia fuori dal computer.
- L'APK resta di debug: niente Play Store e niente APK di produzione.
- Le note della release le scrive git-cliff (`cliff.toml`) dai commit `feat` e `fix` successivi al tag precedente, con il link a ogni commit. Le note automatiche di GitHub elencano solo le pull request, che con git flow in locale non ci sono. Un'introduzione in italiano si può aggiungere a mano su GitHub.

## Pubblicazione web

La stessa build dell'APK è pubblicata come demo su https://kokufin.matteonaif.it, con GitHub Pages. Il workflow è `.github/workflows/pages.yml`: a ogni push su `main`, quindi a ogni release o hotfix, esegue lint, test e build e pubblica `dist/`. Si può avviare anche a mano dalla scheda Actions.

- Il dominio si imposta in Settings > Pages del repository, con sorgente "GitHub Actions" ed "Enforce HTTPS". Con questa sorgente GitHub ignora un eventuale file `CNAME`.
- Gli indirizzi di asset e suoni partono da `/`: l'app funziona solo alla radice di un dominio, non sotto `matteo-naif.github.io/kokufin/`.
- `index.html` ha `noindex`: la demo si raggiunge dal link, non dai motori di ricerca. Non va aggiunto un `robots.txt` con `Disallow`, perché i crawler non leggerebbero più il tag.
- I tag Open Graph danno l'anteprima del link condiviso. L'immagine è `public/og-image.png`, copia di `assets/icon-only.png`: serve un indirizzo fisso e assoluto, che un asset con l'hash nel nome non ha. La favicon è `assets/icon-vector.svg`.
- Senza movimenti in nessun mese la schermata del mese mostra, sopra il riepilogo, l'invito della demo: "Demo: i dati restano in questo browser e possono andare persi." e "Carica dati di esempio" (`DemoInvite` in `MonthScreen`, change `demo-release`). Chi apre il link vuole vedere cosa fa l'app e non sa che i dati di esempio sono in Backup. L'avviso sta accanto al pulsante e sparisce con il primo movimento: fisso toglierebbe spazio al riepilogo.
- L'invito si riconosce con `!Capacitor.isNativePlatform()`, senza una build separata. Nell'APK non compare: chi installa l'app vuole inserire i suoi dati.
- I dati stanno in IndexedDB nel browser del visitatore. Il browser può cancellarli: Safari lo fa dopo 7 giorni d'uso senza interazioni con il sito.

## Icona e splash screen

I sorgenti grafici sono in `assets/`: `icon-vector.svg` (il simbolo), `icon-foreground.png` e `icon-only.png` (1024×1024). Le risorse Android sono fatte a mano, senza generatori:

- Icona adattiva (Android 8+): lo sfondo è il colore `ic_launcher_background` (`#5C3A21`, il primario), il primo piano è il vettore `drawable/ic_launcher_foreground.xml`, con i tracciati copiati da `icon-vector.svg`. Il vettore resta nitido a ogni densità, e un solo file sostituisce i PNG per densità.
- Icona per Android 7 (`mipmap-*/ic_launcher.png` e `ic_launcher_round.png`): PNG ricavati da `icon-only.png`, quadrato e tondo.
- Splash: il tema `AppTheme.NoActionBarLaunch` usa gli attributi di `core-splashscreen`, con lo sfondo dell'app (`app_background`, vedi "Tema scuro") e al centro `drawable/splash_icon.xml` (un cerchio primario con il simbolo). Da Android 12 lo splash lo disegna il sistema, prima la libreria, con gli stessi attributi. Le immagini `splash.png` di Capacitor sono state tolte.
- Scartato `@capacitor/assets`: rimpicciolisce il primo piano con un inset del 16,7% partendo da PNG piccoli, quindi l'icona esce sgranata, e richiede uno sfondo in PNG anche quando è un colore pieno.

## Struttura del codice

Il codice è organizzato per feature. Ogni feature ha una cartella in `src/features/` con le sue schermate, la logica che usa solo lei e i test accanto ai file:

- `month/`: vista del mese (`MonthScreen`), riepilogo "Quanto resta" (`MonthBudget`, con i calcoli di resti, stati e frazioni delle barre in `budget.ts`), spese per categoria (`CategoryBreakdown`, classifica e percentuali da `summary.ts`), barra del mese in basso (`MonthToolbar`), dialog "Vai al mese" (`MonthPickerDialog`, con le frazioni dei mini-grafici in `miniBar.ts`), righe rosse dello sforamento condivise dalle due barre (`stripes.ts`), calcoli del mese (`summary.ts`) e swipe per cambiare mese (`useMonthSwipe.ts`).
- `transactions/`: form di inserimento e modifica (`TransactionForm`) e menu delle categorie (`CategorySelect`).
- `backup/`: esportazione, ripristino, dati di esempio e cancellazione dei movimenti (`BackupScreen`, `backup.ts`, `saveFile.ts`).
- `settings/`: indice delle impostazioni (`SettingsScreen`), preferenze (`PreferencesScreen`, con i modelli e i regolatori delle percentuali) e aspetto (`AppearanceScreen`, scelta del tema).

Il codice usato da più feature resta fuori da `features/`:

- `src/components/`: componenti di interfaccia generici, anche se oggi li usa una sola feature (per esempio `Tabs`, `DatePicker`, il campo Data del form, e `ToastActions`, azione e chiusura di un toast), e quelli usati da più feature, come la barra a tratti dei bucket con la sua legenda (`BucketBar`), che serve a "Vai al mese" e alle Preferenze.
- `src/data/`: database (`db.ts`): modelli, tabelle e query (`transactionsInMonth`, `transactionsInYear`); dati di esempio (`sampleData.ts`), usati da `backup` e `month`.
- `src/lib/`: funzioni senza accesso ai dati: importi (`money.ts`), date, mesi e mese chiuso (`dates.ts`), riproduzione dei suoni (`sound.ts`), tema (`theme.ts`), tasto Indietro di Android (`backButton.ts`).
- `src/config/`: categorie e bucket.

`App.tsx` collega le feature alle rotte e mostra il toast "Movimento eliminato" con "Annulla" (vedi "Toast con un'azione").

## Modello dati

- `Transaction`: `id`, `date` (ISO `YYYY-MM-DD`), `amountCents` (intero, sempre positivo), `kind` (`income` | `expense`), `categoryId`, `note?`.
- `Settings`: `idealPct` con tre valori (`essentials`, `pleasure`, `savings`) la cui somma è 100. Default 50 / 30 / 20 (fino alla 0.6.0 era 30 / 20 / 50: le percentuali già salvate restano). `soundsEnabled` (booleano), default `true`.
- Il mese non è salvato: si ricava dalla data del movimento.
- I risparmi non si registrano: si calcolano. Risparmio del mese = entrate − spese Necessità − spese Desideri. Il valore può essere negativo, quando le spese superano le entrate.
- Le categorie di spesa appartengono solo a Necessità (`essentials`) o Desideri (`pleasure`).

### Dati di esempio

`sampleTransactions(today)` in `src/data/sampleData.ts` è una funzione pura che dà movimenti finti su sei mesi, fino a quello corrente e senza date future (change `demo-release`, 0.8.0). Un mese ha i Desideri oltre il budget, uno le Necessità oltre il budget e uno non ha entrate, così ogni stato si vede.

- `loadSampleData` sostituisce i movimenti in un'unica transazione e non li aggiunge: mescolati ai dati veri non si potrebbero più separare. Percentuali, suoni e tema restano.
- Da Backup, con movimenti presenti, serve una conferma con il conteggio di ciò che si perde; senza movimenti si caricano subito. Dopo il caricamento l'app mostra il mese corrente.
- Dall'invito della demo web (vedi "Pubblicazione web") il focus va alla tab scelta, perché il pulsante toccato non c'è più. Il toast "Movimento eliminato", se è aperto, si chiude: "Annulla" aggiungerebbe un movimento vero a quelli finti.

## Categorie

Definite in `src/config/categories.ts`, con `id` stabili e `name` modificabili. Gli `id` non si cambiano mai, così i movimenti salvati restano validi quando si rinomina una categoria. Le categorie delle entrate sono in `INCOME_CATEGORIES` nello stesso file.

Ogni categoria ha un'icona Phosphor fissa, nel campo `icon` accanto a `id` e `name`; `CATEGORY_ICON` la ricava dall'`id`, come `CATEGORY_NAME` il nome e `CATEGORY_BUCKET` il bucket. Tutte le viste la mostrano con `CategoryIcon` (`src/components/CategoryIcon.tsx`), che con un `id` sconosciuto non mostra nulla. L'icona non va nei dati salvati né nel backup. Compare a sinistra delle righe dell'elenco movimenti, prima del nome nella vista Categorie e nel menu del form. È sempre decorativa (`aria-hidden`): lo screen reader legge il nome della categoria.

- Dalla 0.8.0 (change `month-details`) l'icona sta in un cerchio con il colore del bucket: `--color-primary` per Necessità, `--color-chart-soft` per Desideri, `--color-success` per le entrate. L'icona è `--color-on-fill`: 10,09:1, 3,59:1 e 7,13:1, sopra il 3:1 delle icone. `CategoryIcon` ricava il bucket dall'`id` e ha una prop `size` con il diametro in px: 36 nell'elenco, 44 in Categorie, 32 nel menu del form. Il diametro è scritto in `rem` (36 px = `2.25rem`), così con il carattere ingrandito il cerchio cresce con l'icona.
- Il colore non è l'unico modo di riconoscere il bucket: è scritto nella vista Categorie e nei gruppi del menu del form.
- Riga dell'elenco movimenti: la descrizione, al massimo due righe (`line-clamp-2`, `wrap-break-word`), e sotto il nome della categoria in `0.875rem` e `--color-text-tertiary`. Senza descrizione solo il nome, in corpo normale (`t.note ? … : CATEGORY_NAME.get(t.categoryId)`: anche una descrizione vuota ripiega sul nome). TalkBack legge descrizione, categoria e importo dal testo visibile; uno spazio tra i due `span` li separa nel nome. Niente `aria-label` sul pulsante della riga, che ripeterebbe a mano il testo visibile (WCAG 2.5.3).
- Con `compact-transaction-row` (0.7.0) la categoria, con la descrizione, restava solo in uno `span` `sr-only` e si riconosceva a vista dall'icona. Il prototipo della 0.8.0 la rimette in piccolo: con il cerchio la riga è già alta 36 px, e due righe di testo non la allungano quasi.

Nel form del movimento la categoria si sceglie con un menu a tendina di Base UI (`CategorySelect`), con l'etichetta visibile "Categoria" e il testo iniziale "Scegli una categoria". Le spese sono divise in due gruppi con il nome del bucket, così chi registra vede dove va la spesa. Ogni voce ha icona nel cerchio del bucket, nome e una spunta sulla voce scelta, ed è alta almeno 44 px; il campo chiuso mostra icona e nome della categoria scelta, con il chevron in fondo a destra. La lista si apre sotto il campo.

Prima le categorie erano chip (i *filter chip* di Material 3): tutte visibili e scelte con un tocco. La prova con TalkBack li ha scartati: ogni chip è un elemento a sé, e per arrivare a data, nota e Salva bisognava scorrere tutte le 13 categorie di spesa. Poi c'era un `<select>` nativo, che per TalkBack è un solo elemento ma non può mostrare icone nelle voci. Il menu di Base UI tiene il campo chiuso come un solo elemento e mostra le icone. Prima di adottarlo è stato provato sul telefono con TalkBack (change `category-icons`, 2026-12-12): campo letto come "Categoria" e valore, voci e gruppi annunciati, Indietro che chiude la lista, lista che scorre con il carattere al massimo. Due accorgimenti vengono da quella prova:

- Base UI mette `aria-hidden` sul titolo del gruppo e lo usa solo come nome del gruppo, che TalkBack non legge. Il titolo è reso senza `aria-hidden`, così si sente scorrendo la lista. Con `aria-hidden="false"` TalkBack lo legge lo stesso, ma axe segnala `aria-required-children`: per questo l'attributo si toglie del tutto.
- La lista si apre dentro il componente, quindi dentro `<main>`, e non in fondo a `<body>`: altrimenti il suo testo resta fuori dai landmark (regola `region` di axe).

Il campo Data ha lo stesso aspetto del campo Categoria (change `date-field`, 2026-12-20): un pulsante con `inputClass`, la data in italiano a sinistra ("20 dicembre 2026", `dateLabel` in `src/lib/dates.ts`) e `CalendarBlankIcon` in fondo a destra. Il tocco apre un popover di Base UI con il calendario di react-day-picker (`DatePicker`, `src/components/DatePicker.tsx`), sul modello del Date Picker di shadcn: settimana da lunedì, frecce per il mese precedente e successivo, giorni da 44 px, giorno scelto pieno nel primario. All'apertura il focus va sul giorno scelto; la scelta chiude il calendario e riporta il focus sul campo. Il popup si apre sotto il campo, o sopra se sotto non c'è spazio, e dentro `<main>` come la lista delle categorie.

- Prima c'era un `<input type="date">` nativo, con la resa di Chrome per Android: sotto il campo Categoria non sembrava dello stesso form. Scartato anche lo stile sul campo nativo: il testo della data e il selettore restano quelli del browser.
- Un pulsante legato a una `<label>` prende il nome solo dall'etichetta, quindi TalkBack non leggerebbe la data. Il pulsante usa `aria-labelledby` con l'etichetta (`Field` le dà l'`id` `<campo>-label`) e il testo della data: "Data 20 dicembre 2026". Il popup prende il nome dall'etichetta, "Data".
- Le intestazioni dei giorni della settimana sono nascoste allo screen reader da react-day-picker: ogni giorno ha già il nome completo ("Oggi, domenica 20 dicembre 2026, selezionato").
- Provato sul telefono con TalkBack il 2026-12-20 (APK 0.6.0 di sviluppo): campo letto come un solo elemento con etichetta e data, mese, frecce e giorni annunciati, doppio tocco che sceglie il giorno e riporta il focus sul campo, Indietro che chiude il calendario, calendario dentro lo schermo con il carattere al massimo, bersagli da 44 px.

Il tipo (Spesa o Entrata) si sceglie con un *segmented button* di Material 3: due segmenti a tutta larghezza, ciascuno largo metà riga, quindi facili da toccare. Sono radio nascosti alla vista, e il segmento scelto ha sfondo primario e `CheckIcon`, come in Material: il colore non è l'unico segnale. Con due soli valori TalkBack passa da due elementi, quindi non serve un select. Le tab non vanno bene, perché in Material passano da una vista all'altra e non scelgono un valore. Lo switch nemmeno, perché è fatto per acceso/spento e non per due valori con un nome.

## Quanto resta

Il riepilogo del mese risponde a una domanda: quanto posso ancora spendere? Dall'alto: la riga delle Entrate, Necessità, Desideri e il riquadro del Risparmio (change `budget-left`, 0.8.0, variante "Quanto resta" del prototipo). Ha preso il posto delle barre con il riquadro di `budget-bars`, che mettevano sullo stesso piano tre barre, tre testi di stato e tre coppie "speso / obiettivo". Prima ancora c'era il waffle di `add-monthly-waffle-50-30-20`: per sapere quanto resta bisognava contare caselle.

- Nei testi visibili i bucket si chiamano "Necessità", "Desideri" e "Risparmio" (`name` in `BUCKETS`), in tutta l'app.
- `budget = percentuale × entrate del mese` (`idealCents`); per il Risparmio lo stesso calcolo dà l'obiettivo.
- Necessità e Desideri: a sinistra il nome, senza percentuale; a destra il numero grande e sotto la didascalia. Il numero è quanto resta: il minore tra budget − speso ed entrate − tutte le spese, mai sotto zero, così non dà un permesso che le entrate non coprono. La didascalia è "da spendere" a mese aperto (anche futuro) e "non spesi" a mese chiuso.
- Oltre il budget il numero è l'eccesso (speso − budget), in rosso Errore, con "oltre il budget" e `WarningIcon` rossa accanto al nome. Speso uguale al budget: "0,00 €" e "da spendere", senza rosso né icona.
- Sotto la barra "Spesi X su Y", con Y il budget. Quando il resto è limitato dalle entrate e non dal budget, una nota lo spiega: "Hai ancora X di budget, ma solo Y di entrate. Se li spendi, non risparmi nulla.", oppure, con resto zero, "Hai ancora X di budget, ma le entrate sono finite."
- Budget allo 0%: il numero è lo speso, rosso e con "oltre il budget" se maggiore di zero, altrimenti "spesi"; al posto della barra e di "Spesi X su Y" c'è "Budget allo 0%: ogni spesa lo supera."
- Barra: una sola scala, il 100% della larghezza vale le entrate del mese, uguale per le due barre. Il riempimento parte da sinistra ed è lungo quanto lo speso; una tacca segna il budget. Fino alla tacca il riempimento ha il colore del bucket, oltre la tacca è a righe diagonali rosse. Una barra oltre le entrate si ferma al 100%, senza sfumatura. Scartata la scala sul budget: due barre vicine con scale diverse non si confrontano. Scartato anche un tratto colorato tra la tacca e la fine della barra: provato nel prototipo, confondeva.
- La tacca torna dopo il "Niente tacca" di `budget-bars`: quella scelta era legata al riquadro, che qui non c'è più, e con una barra lunga quanto le entrate serve un segno per il budget.
- Misure: nome in Space Mono 700, `1rem`; numero in Work Sans 600, `1.75rem`, su una riga; barra alta 20 px a pillola con il bordo `--color-border`; tacca larga 3 px nel colore del testo, 4 px oltre la barra sopra e sotto, con 1 px di alone nel colore dello sfondo, che la tiene visibile anche dove coincide con la fine del riempimento. Numero e didascalia sono allineati a destra; se nome e numero non stanno su una riga, il numero va a capo a destra.
- Entrate: l'importo. Se le spese superano le entrate, sotto, allineato a destra e nel colore del testo, "Hai speso Z più delle entrate". Z è uguale alla parte negativa del Risparmio: i due numeri vengono dallo stesso calcolo.
- Risparmio = entrate − spese Necessità − spese Desideri, anche negativo, in un riquadro a parte (`rounded-field`, fondo `--color-surface`) senza barra: nome e importo sulla prima riga, sotto il testo di stato. Sopra l'obiettivo "+Z sull'obiettivo", uguale "Obiettivo raggiunto", sotto (anche negativo) `WarningIcon` rossa e "Mancano Z". Gli stessi testi a mese aperto e chiuso. Rischio accettato: a inizio mese, appena entrato lo stipendio, il Risparmio dice "+Z sull'obiettivo" anche se il mese non è finito.
- Un mese è chiuso dal giorno dopo il suo ultimo giorno (`isMonthClosed` in `src/lib/dates.ts`). Decide la didascalia "non spesi" e il toast di un movimento salvato in un mese chiuso, "Movimento salvato. Mese aggiornato: <mese anno>".
- Con entrate pari a zero non c'è scala: "Entrate 0,00 €", Necessità e Desideri con lo speso e "spesi", senza barra; il riquadro del Risparmio ha "Aggiungi un'entrata per calcolare budget e risparmio" e il pulsante "Aggiungi entrata", che apre il form con il tipo Entrata (il tipo passa nello state della cronologia, in `NavState.kind`). Nessuna stima dai mesi precedenti.
- I calcoli sono funzioni pure, in `src/features/month/budget.ts`: `budgetRows` restituisce per Necessità e Desideri speso, budget, stato (`left` con resto e budget rimasto, o `over` con l'eccesso) e tre frazioni delle entrate, da 0 a 1: parte piena, parte a righe e posizione della tacca. Per il Risparmio importo, obiettivo e stato. Il componente `MonthBudget` compone i testi e disegna soltanto.
- Quando cambiano le entrate riempimenti e tacche passano alla nuova posizione con una transizione di 300 ms, tolta con la riduzione delle animazioni.
- Accessibilità: per Necessità e Desideri barre e testi visibili sono nascosti alle tecnologie assistive, e ogni riga ha una sola frase `sr-only`, per esempio "Necessità, 116,30 € da spendere, spesi 808,70 € su 925,00 €"; la nota e il testo del budget allo 0% entrano nella frase. La riga delle Entrate e il riquadro del Risparmio sono testo normale. Righe e barre non sono controlli: il tocco non fa nulla.

## Design system

- Tema chiaro e tema scuro. I valori e i contrasti di questa sezione sono del tema chiaro; quelli del tema scuro sono in "Tema scuro".
- Palette monocromatica: neutri caldi più un marrone, in linea con il riso del nome.
- Primario `#5C3A21` (marrone scuro). Contrasto 10,09:1 su bianco, e lo stesso valore con testo bianco sul primario.
- Tinte del marrone per i grafici: `#5C3A21` (10,09:1 su bianco) e `#B07C52` (3,59:1). Entrambe superano il 3:1 su bianco richiesto per i grafici. Distinguono i due bucket in tutta l'app: `#5C3A21` è Necessità, `#B07C52` Desideri, nelle barre del mese, nei mini-grafici di "Vai al mese" e nel cerchio delle icone delle categorie, dove le entrate sono verde Successo. Il loro uso è descritto in "Regole per i grafici".
- Neutri: `#FFFFFF` (sfondo), `#F7F3EE` (superfici), `#E6DFD6` (separatori e fondo delle barre), `#5A5148` (testo secondario: 7,76:1 su bianco, 7,03:1 su `#F7F3EE`, 5,87:1 su `#E6DFD6`), `#1F1A16` (testo principale: 17,25:1 su bianco).
- `#857768` per i bordi dei campi e dei componenti: 4,34:1 su bianco, 3,93:1 su `#F7F3EE`, 3,29:1 su `#E6DFD6`, quindi supera il 3:1 su tutti gli sfondi della palette. Non si usa per il testo, perché 4,34:1 non raggiunge 4,5:1.
- Colori semantici, presi dalla palette di Tailwind, per i messaggi all'utente come i toast. Sono l'unica eccezione alla palette monocromatica e non si usano per bucket e grafici. Per ogni significato una tinta 800 per testo, icona e bordo e una tinta 50 per lo sfondo:
  - Successo `#166534` su `#F0FDF4` (6,81:1; 7,13:1 su bianco).
  - Errore `#991B1B` su `#FEF2F2` (7,60:1; 8,31:1 su bianco).
  - Avviso `#92400E` su `#FFFBEB` (6,84:1; 7,09:1 su bianco).
  - Informazione `#1E40AF` su `#EFF6FF` (8,01:1; 8,72:1 su bianco).
  Come per gli stati dei bucket, il significato non è affidato al colore: ogni messaggio ha testo e icona.
- Gli errori di validazione restano accanto al campo, non nei toast, in un riquadro con i colori Errore (testo e bordo `#991B1B`, sfondo `#FEF2F2`) e `WarningCircleIcon`: è il componente `ErrorMessage` (`src/components/ErrorMessage.tsx`). Il campo non valido ha il bordo `#991B1B` (8,31:1 su bianco).
- Il verde Successo `#166534` (7,13:1 su bianco) colora anche gli importi delle entrate nell'elenco movimenti e il cerchio delle loro icone. Le uscite restano nel colore del testo: il rosso farebbe sembrare ogni spesa un errore e toglierebbe forza all'unico avviso vero, lo sforamento di un bucket. Il significato non dipende dal colore, perché ogni importo ha il segno "+" o "−".
- Titoli in Space Mono, testi in Work Sans.
- Con una sola tinta non si può affidare lo stato al colore. Ogni bucket oltre il budget ha un testo ("oltre il budget") e un'icona, oltre alle righe diagonali e al numero rosso.
- Colori delle barre del mese: riempimento `--color-primary` (`#5C3A21`) per Necessità e `--color-chart-soft` (`#B07C52`) per Desideri; bordo della barra `--color-border` (`#857768`); tacca nel colore del testo `#1F1A16` con un alone di 1 px nel colore dello sfondo (`--color-bar-gap`); parte oltre il budget a righe diagonali `--color-bar-negative` (`#991B1B`) e `--color-bar-stripe` (`#FEF2F2`), rosso Errore e la sua tinta 50. I token `--color-bar-fill` e `--color-bar-box` sono stati tolti con `budget-left`. `#B07C52` non va schiarito: sotto 3:1 non supera WCAG 1.4.11.
- Il rosso Errore ha altri due usi oltre ai messaggi, entrambi per un pericolo vero. Il primo sono gli stati negativi del riepilogo del mese: la parte delle barre oltre il budget, il numero dell'eccesso e le icone di avviso (bucket oltre il budget, Risparmio sotto l'obiettivo). Il secondo sono le azioni distruttive: "Elimina" nel form del movimento è un pulsante con bordo e testo `#991B1B` e `TrashIcon`, non pieno perché l'azione principale della schermata resta "Salva"; il pulsante di conferma di `ConfirmDialog` ("Elimina", "Ripristina", "Sostituisci", "Esporta e cancella", "Cancella senza backup") è pieno `#991B1B` con testo bianco; "Esporta e cancella" e "Cancella senza backup" nella pagina Backup hanno il bordo rosso, senza icona. Contrasto 8,31:1 in tutti e due i casi. Il colore non è l'unico segnale: etichetta, icona e dialog di conferma dicono già l'azione. Le classi sono `destructiveOutlineButtonClass` e `destructiveButtonClass` in `src/components/styles.ts`, accanto a `primaryButtonClass` e `secondaryButtonClass`.
- `ConfirmDialog` ha un testo facoltativo sotto il titolo, `description`, collegato con `aria-describedby` (change `reset-data`, 0.8.0). Ha sempre due soli pulsanti, conferma e "Annulla", con il focus su "Annulla". Durante l'azione sono disattivati tutti e due: chiudere il dialog non fermerebbe l'azione. Se un'azione ha più varianti, ognuna ha il suo pulsante nella pagina e la sua conferma: un dialog con "Esporta e cancella" e "Cancella senza backup" vicini, provato sul telefono, ha portato a un tocco sbagliato che cancellava senza rimedio.
- Dialog modali (`ConfirmDialog` e "Vai al mese", costruiti su `ModalDialog`): larghi al massimo 24rem, con almeno 24 px liberi per lato sugli schermi stretti. Margine e padding (24 px) sono in px e non in `rem`: con il carattere al 200% lo spazio resta al contenuto, e in "Vai al mese" icone e testi non escono dalle celle. La classe comune è `dialogClass` in `src/components/styles.ts`.
- Pulsanti disattivati, come in Material 3 con il colore del testo `#1F1A16` al posto di *on-surface*: i pulsanti pieni (primario e distruttivo) hanno sfondo al 12% e testo al 38%; quelli con bordo (secondario e distruttivo con bordo) hanno bordo al 12% e testo al 38%, con lo sfondo invariato. Il grigio toglie anche il colore dell'azione: un pulsante che non si può usare non segnala più un pericolo. WCAG 1.4.3 e 1.4.11 escludono i componenti inattivi dai requisiti di contrasto, e TalkBack annuncia lo stato grazie all'attributo `disabled` nativo. Scartato `opacity-50`: lascia visibile il rosso e su sfondi diversi dal bianco produce colori fuori dalla palette.
- Contrasti delle barre, misurati con la formula WCAG: `#5C3A21` su bianco 10,09:1; `#B07C52` su bianco 3,59:1; bordo `#857768` su bianco 4,34:1; righe `#991B1B`/`#FEF2F2` 7,60:1, `#991B1B` su bianco 8,31:1. La tacca `#1F1A16` su bianco ha 17,25:1, ma sul riempimento di Necessità `#5C3A21` solo 1,71:1: l'alone bianco di 1 px la separa (bianco su `#5C3A21` 10,09:1, su `#B07C52` 3,59:1, su `#991B1B` 8,31:1).
- Layout pensato per il telefono: una colonna, bersagli di tocco di almeno 44 px.
- Raggi per ruolo, token `--radius-*` in `src/index.css`: pillola (`rounded-full`) per pulsanti, pulsanti con sola icona, segmented button (`first:rounded-l-full last:rounded-r-full`) e barre dei grafici; 0,75rem (`rounded-field`) per campi, menu, riquadri, celle (giorni del calendario, mesi di "Vai al mese"), messaggi di errore e toast; 1,75rem (`rounded-dialog`) per i dialog; 1rem (`rounded-fab`) per il "+". Lo switch resta tondo: lo stato si legge dalla posizione del cerchio. Ogni raggio ha un nome che dice il ruolo, così non si sceglie a occhio, e una classe `rounded` senza ruolo non si usa.
- Il raggio unico di 0,25rem, deciso per evitare i "pilloloni" (un elemento a tutta larghezza che diventa una pillola), è stato sostituito nella 0.8.0 con le forme morbide provate nel prototipo. Il rischio non c'è: a pillola sono solo i pulsanti, larghi quanto il testo, il segmented button e le barre, che sono sottili. I campi a tutta larghezza hanno 0,75rem. Il contorno del focus segue il raggio dell'elemento.
- Token di colore per ruolo, in `src/index.css`. Nei componenti non si scrivono colori: ogni colore passa da un token, così il tema scuro cambia solo i valori. Valori del tema chiaro:
  - `--color-on-fill` `#FFFFFF`: testo e icone sui fondi pieni, al posto di `text-white`, comprese le icone nei cerchi delle categorie. Contrasti: 10,09:1 sul primario, 8,31:1 su Errore, 7,13:1 su Successo. Su `#B07C52` (Desideri) è 3,59:1: basta per icone e grafici (3:1), non per il testo.
  - `--color-text-tertiary` `#7A6D5F`: nome della categoria sotto la descrizione. 5,02:1 su bianco, 4,55:1 su `#F7F3EE`. Non va schiarito: sotto 4,5:1 non supera WCAG 1.4.3.
  - `--color-toolbar` `#F7F3EE` (barra del mese) e `--color-tone` `#E6DFD6` (pulsante tonale della barra). Il testo principale ha 15,61:1 sul primo e 13,05:1 sul secondo.
  - `--color-dialog` `#FFFFFF`: fondo di dialog e menu. `--color-dialog-selected` `#F7F3EE`: voce o cella scelta al loro interno.
  - `--color-scrim` `#1F1A16` al 50%: velo dietro i dialog.

## Tema scuro

La pagina "Aspetto" offre Sistema (predefinito), Chiaro e Scuro (change `dark-theme`, 0.8.0). La scelta si applica al tocco, senza "Salva". Riferimenti visivi: `openspec/mockups/0.8.0/`, da `7-conferme-e-aspetto.png` a `10-scuro-dialog-e-testo-200.png`.

- La scelta sta in `localStorage`, chiave `kokufin-theme` (`system` | `light` | `dark`; se manca vale `system`), e non in `settings`. Dexie si legge in modo asincrono, e aspettarlo farebbe lampeggiare il bianco all'avvio. Così il tema resta anche fuori dal backup: è una preferenza del telefono, non un dato.
- Uno script in `index.html`, prima del CSS, mette `data-theme="dark"` su `<html>`: il primo disegno è già scuro. `src/lib/theme.ts` ripete la stessa regola, salva la scelta e segue `prefers-color-scheme` quando vale `system`. `theme.test.ts` confronta i due esiti.
- I valori scuri stanno nel blocco `:root[data-theme='dark']` di `src/index.css`, con `color-scheme: dark`. Niente varianti `dark:` nei componenti. `src/index.test.ts` controlla che ogni token di colore abbia un valore scuro. I token `--color-bar-*` rimandano ad altri token, quindi cambiano da soli.
- Al buio le superfici rialzate si distinguono con un fondo più chiaro, non con l'ombra.
- I tre pulsanti di opzione sono `input type="radio"` nativi disegnati con i token: quelli del browser al buio hanno un fondo grigio fuori dalla palette.
- Barre di sistema: la WebView non arriva sotto le barre (niente `viewport-fit=cover`), quindi dietro si vede il `windowBackground` dell'activity. È il colore pieno `app_background`, in `values/colors.xml` e `values-night/colors.xml`, uguale a `--color-bg` (lo controlla `src/index.test.ts`).
- Il plugin locale `NightMode` (`NightModePlugin.java`) dà all'activity il tema scelto: `light`, `dark` o `system`. Da Android 12 usa `UiModeManager.setApplicationNightMode`, che il sistema salva. Prima usa `SharedPreferences` e `AppCompatDelegate.setDefaultNightMode`, rimesso da `MainActivity` a ogni avvio; a ogni cambio ricalcola il tema dell'activity e avvisa la WebView, che altrimenti terrebbe il vecchio `prefers-color-scheme`.
- Dopo il plugin `SystemBars.setStyle` di `@capacitor/core` sceglie icone chiare o scure. Si ripete quando cambia il tema del telefono.
- Lo splash segue la scelta nell'app da Android 12. Prima segue il telefono, perché Android lo disegna prima che l'app parta.

Valori:

| Token | Scuro |
| --- | --- |
| `bg` / `surface` | `#1A1613` / `#262019` |
| `toolbar`, `dialog` | `#332B23` |
| `dialog-selected` / `tone` | `#3D3329` / `#4A3F34` |
| `separator` / `border` | `#3A322A` / `#8F8172` |
| `text` / `text-secondary` / `text-tertiary` | `#F3EDE4` / `#B8AB9C` / `#A89B8C` |
| `primary` / `chart-soft` (Desideri) | `#E3B78C` / `#A8744B` |
| `on-fill` | `#1A1613` |
| `error` / `error-surface` | `#F2A39B` / `#3B1A18` |
| `success` / `success-surface` | `#8FD3A6` / `#15301F` |
| `warning` / `warning-surface` | `#FCD34D` / `#33240A` |
| `info` / `info-surface` | `#93C5FD` / `#172A4A` |
| `scrim` | nero al 60% |

Contrasti delle coppie in uso, misurati con la formula WCAG il 2026-12-28 (minimo 4,5:1 per il testo, 3:1 per bordi, icone e grafici):

| Coppia | Chiaro | Scuro |
| --- | --- | --- |
| `text` su `bg` / `surface` | 17,25 / 15,61 | 15,45 / 13,85 |
| `text` su `toolbar` / `tone` | 15,61 / 13,05 | 11,95 / 8,79 |
| `text` su `dialog` / `dialog-selected` | 17,25 / 15,61 | 11,95 / 10,59 |
| `text-secondary` su `bg` / `surface` | 7,76 / 7,03 | 8,00 / 7,17 |
| `text-secondary` su `dialog` / `dialog-selected` | 7,76 / 7,03 | 6,19 / 5,48 |
| `text-tertiary` su `bg` | 5,02 | 6,62 |
| `primary` su `bg` / `surface` | 10,09 / 9,13 | 9,78 / 8,76 |
| `primary` su `dialog` / `dialog-selected` / `tone` | 10,09 / 9,13 / 7,63 | 7,56 / 6,70 / 5,57 |
| `chart-soft` su `bg` / `surface` | 3,59 / 3,25 | 4,51 / 4,04 |
| `chart-soft` su `dialog` / `dialog-selected` | 3,59 / 3,25 | 3,49 / 3,09 |
| `border` su `bg` / `surface` / `separator` | 4,34 / 3,93 / 3,29 | 4,75 / 4,26 / 3,32 |
| `border` su `dialog` / `dialog-selected` | 4,34 / 3,93 | 3,67 / 3,26 |
| `on-fill` su `primary` / `error` / `success` | 10,09 / 8,31 / 7,13 | 9,78 / 8,98 / 10,30 |
| `on-fill` su `chart-soft` (solo icone) | 3,59 | 4,51 |
| `success` su `bg` / `success-surface` | 7,13 / 6,81 | 10,30 / 8,16 |
| `error` su `bg` / `surface` / `error-surface` | 8,31 / 7,52 / 7,60 | 8,98 / 8,05 / 7,79 |
| `error` su `dialog` / `dialog-selected` | 8,31 / 7,52 | 6,94 / 6,15 |
| `warning` su `warning-surface` | 6,84 | 10,42 |
| `info` su `info-surface` | 8,01 | 7,94 |

- `dialog-selected` non va schiarito oltre `#3D3329`: bordo e Desideri scenderebbero sotto 3:1.
- La tacca sul riempimento di Necessità ha 1,58:1 al buio (1,71:1 in chiaro): la separa l'alone nel colore dello sfondo, che sul riempimento ha 9,78:1. Necessità e Desideri affiancati hanno 2,17:1 (2,81:1 in chiaro): li separano i 2 px di stacco.

## Linee guida di interfaccia

- Per i pattern di interazione e i componenti si seguono le linee guida di Material Design 3 (https://m3.material.io/): navigazione, pulsanti, FAB, dialoghi, tab, comportamento allo scroll, misure e spaziature dei componenti. Su Android sono le convenzioni che l'utente già conosce.
- L'aspetto visivo resta quello del design system di Kokufin: palette, font, icone Phosphor e bersagli di tocco. Dove Material e il design system divergono su colori, tipografia o icone, vale il design system.
- Quando una scelta si discosta da Material, la spec che la descrive ne spiega il motivo.

## Barra del mese

I controlli del mese stanno in basso, a portata di pollice (change `month-toolbar`, 0.8.0): a sinistra una *floating toolbar* di Material 3 (`MonthToolbar`, `src/features/month/MonthToolbar.tsx`), a destra il "+". Prima erano in alto nell'intestazione, su due righe, con un FAB esteso "Aggiungi" che copriva gli importi e si stringeva con lo scroll.

- La barra è un `nav` con nome "Mese": mese precedente, "Vai al mese" (`CalendarBlankIcon`, nome "Novembre 2026, scegli il mese") e mese successivo. Fuori dal mese corrente c'è anche un pulsante tonale (fondo `--color-tone`, testo primario) con i primi tre caratteri del mese corrente, per esempio "Dic", e il nome accessibile "Dic, torna a dicembre 2026", che comincia con il testo visibile (WCAG 2.5.3). Dopo il tocco il pulsante sparisce e il focus passa alla freccia del mese precedente, che c'è sempre.
- Frecce e swipe si fermano al mese corrente: i mesi futuri si aprono da "Vai al mese". Al mese corrente e nei mesi futuri la freccia "successivo" ha `aria-disabled="true"` e non `disabled`, perché un pulsante che si disabilita mentre ha il focus lo perde: resta raggiungibile, il tocco non fa nulla e il colore è il testo al 38%, come gli altri controlli disattivati. Lo swipe a sinistra, negli stessi mesi, riporta il contenuto al suo posto.
- Il "+" (`rounded-fab`, primario, nome "Aggiungi movimento") non ha etichetta e non cambia forma con lo scroll.
- Misure: barra alta 64 px a pillola, padding 8 px, 4 px tra i pulsanti, fondo `--color-toolbar` con ombra di livello 2; pulsanti 48 × 48 px, icone 24 px; "+" 56 × 56 px; 16 px dai bordi, più l'area sicura in basso. Le misure sono in px e non in `rem`: con il carattere al 200% la barra non deve coprire metà schermo. Il testo "Dic" resta in `rem`. Barra e "+" stanno in un contenitore fisso largo quanto la colonna, con `pointer-events-none`, così la fascia tra i due lascia passare i tocchi all'elenco.
- Ordine nel DOM uguale all'ordine visivo: titolo, ingranaggio, riepilogo, tab, elenco, barra del mese, "+". Chi usa TalkBack trova i controlli del mese dopo l'elenco, ma li raggiunge con la navigazione per punti di riferimento.
- L'intestazione ha solo il titolo `h1`, che non è più un pulsante, e l'ingranaggio. L'`h1` ha `aria-live="polite"`: il nuovo mese si annuncia una volta, da qualunque controllo arrivi il cambio. Dopo 48 px di scroll compare in alto una riga fissa di `2.25rem` con il nome del mese, `aria-hidden` perché il titolo è già letto, e `fixed`, così la pagina non salta. Le tab sono sticky sotto di lei (`stickyTop` di `Tabs`, che non conosce il mese) e alte 48 px.
- Fasce fisse: `scroll-padding-top: 5.5rem` (riga, tab e contorno del focus) e `scroll-padding-bottom: calc(6rem + env(safe-area-inset-bottom))`, che è anche il fondo della schermata del mese: il focus non resta sotto le fasce (WCAG 2.4.11) e l'ultimo movimento si scorre fuori dalla barra.
- I toast nella schermata del mese stanno sopra la barra, a 88 px dal basso più l'area sicura; nelle altre viste a 16 px. La distanza la passa `App` al `Toaster` secondo la rotta.

## Toast con un'azione

Dopo l'eliminazione di un movimento il toast "Movimento eliminato" ha "Annulla", che rimette il movimento com'era, e una ✕ per chiuderlo (change `undo-delete`, 0.8.0). La conferma prima di eliminare resta: riduce gli errori, "Annulla" corregge quelli che passano.

- Il toast non scade (`duration: Infinity`). Un tempo limite escluderebbe chi è lento, chi usa TalkBack e deve trovare il pulsante, chi viene interrotto: WCAG 2.2.1 chiede di poter disattivare o allungare i limiti di tempo, e il modo più semplice è non metterne. Gli altri toast, senza azione, spariscono da soli come prima.
- Si chiude con "Annulla", con la ✕, con uno swipe, oppure quando l'utente passa ad altro: cambia mese, apre un movimento o un nuovo movimento, apre le impostazioni. Il cambio di tab non lo chiude. La chiusura sta nelle azioni dell'utente in `App`, non in un effetto sull'indirizzo: anche il ritorno al mese dopo l'eliminazione cambia indirizzo e lo chiuderebbe subito. Chiuso il toast, l'eliminazione resta.
- Il toast sta in `App`, non nel form: quando compare il form è già smontato. `TransactionForm` chiama `onDeleted(transaction)`; "Annulla" fa `db.transactions.add(transaction)` con lo stesso `id`, poi aumenta il contatore `revision`, che `MonthScreen` ha tra le dipendenze della lettura dei dati. Scartato `useLiveQuery` di Dexie: una dipendenza in più per un solo caso. Dopo il ripristino compare "Movimento ripristinato". "Annulla" non suona: il suono dell'eliminazione è già partito e non c'è un suono per il ripristino.
- I pulsanti sono di `ToastActions` (`src/components/ToastActions.tsx`), passato come `action` a sonner, e non il `closeButton` di sonner, che metterebbe la ✕ prima del testo nel DOM: l'ordine del focus resta quello visivo. Nomi accessibili "Annulla eliminazione", che contiene il testo visibile (WCAG 2.5.3), e "Chiudi il messaggio". Bersagli da 48 px.
- Disposizione come una notifica Android: la ✕ in alto a destra, sulla riga del testo, e "Annulla" sotto il testo, allineato a lui; ordine del focus testo, ✕, "Annulla". Scartati i due pulsanti accanto al testo, che a 320 px lo spezzavano lettera per lettera, e i due pulsanti su una riga sotto, a destra, come nello snackbar di Material con testo lungo: provati sul telefono, sembravano staccati dal messaggio. La ✕ misura 48 px in px, e padding e gap di tutti i toast sono in px (16 e 12), come la barra del mese: con il carattere al 200% lasciano spazio al testo. Il testo va a capo con la sillabazione italiana (`hyphens-auto`) e non con l'`overflow-wrap: anywhere` di sonner, che spezza le parole in un punto qualsiasi.
- Focus: dopo l'eliminazione va su "Annulla", senza scorrere la pagina (`preventScroll`). Il toast sta in fondo al documento: provato sul telefono il 2026-12-24, con TalkBack ci si arrivava solo scorrendo tutto l'elenco. Lo spostamento segue la conferma dell'utente, quindi non arriva inatteso. Dopo "Annulla", dopo la ✕ e dopo uno swipe con il focus nel toast (`onDismiss`) va alla tab scelta; `Tabs` espone il pulsante della tab scelta con `selectedRef`. Se il toast si chiude per un'altra azione il focus resta dove l'utente ha toccato.
- I pulsanti del toast fermano la propagazione dell'evento `focus`. sonner ricorda l'elemento che aveva il focus prima di entrare nel toast e ce lo riporta quando il focus esce: con TalkBack era una riga dell'elenco, e il focus non arrivava alla tab.
- Spazio: finché il toast è aperto, `ToastActions` scrive la sua altezza in `--toast-space` sulla radice del documento. Il fondo della schermata del mese e `scroll-padding-bottom` crescono di tanto, così l'ultimo movimento si raggiunge e il focus non finisce sotto il toast. L'altezza si misura all'apertura.
- Rischi accettati: con il carattere al 200% il toast copre circa un quarto dello schermo, e si toglie con la ✕ o uno swipe. Se l'app si chiude con il toast aperto l'eliminazione resta: vale la conferma.


- Tutte le icone vengono dalla famiglia Phosphor (https://phosphoricons.com/), tramite `@phosphor-icons/react`. Niente SVG disegnati a mano né icone di altre librerie.
- Si importano i nomi con il suffisso `Icon` (per esempio `GearIcon`): quelli senza suffisso sono deprecati.
- Peso `bold`, dimensione `1.25rem`, colore del testo (`currentColor`). Questi valori e `aria-hidden` sono fissati una volta sola da `IconProvider` (`src/components/IconProvider.tsx`), usato in `App`: le singole icone non li ripetono. Unica eccezione: le icone della barra del mese e del "+" sono di 24 px, come nella *floating toolbar* di Material 3 (vedi "Barra del mese").
- L'icona non porta mai da sola un significato: il nome accessibile lo dà il pulsante (`aria-label`) o il testo accanto, come per gli stati dei bucket.
- Icone in uso: `GearIcon` (impostazioni), `PlusIcon` (aggiungi movimento), `CaretLeftIcon` e `CaretRightIcon` (mese precedente e successivo, anno precedente e successivo nel dialog "Vai al mese", voci dell'indice impostazioni), `ArrowLeftIcon` (indietro), `CalendarBlankIcon` (pulsante della barra del mese che apre "Vai al mese"), `WarningIcon` (accanto al nome di un bucket oltre il budget, nel riquadro del Risparmio sotto l'obiettivo e nelle celle di "Vai al mese" con un budget superato o il Risparmio sotto l'obiettivo), `WarningCircleIcon` (errori di validazione accanto ai campi), `CaretDownIcon` nel menu delle categorie (dalla 0.8.0 non più nel titolo del mese, che non è un pulsante), `CalendarBlankIcon` anche in fondo a destra del campo Data, `CaretLeftIcon` e `CaretRightIcon` anche nel suo calendario, `CheckIcon` sulla voce scelta del menu, `CaretDownIcon` anche nella riga "Altre N categorie" della vista Categorie, capovolta quando l'elenco è aperto, `TrashIcon` prima dell'etichetta del pulsante "Elimina" nel form del movimento, `MinusIcon` e `PlusIcon` nei regolatori delle percentuali in Preferenze, `XIcon` nel pulsante che chiude un toast con un'azione. Le righe dell'elenco movimenti usano `CaretRightIcon` come *trailing icon* di Material, per dire che la riga si apre, e l'icona della categoria come *leading icon*.
- Icone delle categorie, una per categoria e tutte diverse: `HouseIcon` (Casa), `LightningIcon` (Bollette), `ShoppingCartIcon` (Spesa alimentare), `BusIcon` (Trasporti), `FirstAidKitIcon` (Salute), `WifiHighIcon` (Telefono e internet), `ShieldCheckIcon` (Assicurazioni), `ForkKnifeIcon` (Ristoranti), `TicketIcon` (Svago), `AirplaneIcon` (Viaggi), `TShirtIcon` (Abbigliamento), `ArrowsClockwiseIcon` (Abbonamenti), `GiftIcon` (Regali), `BriefcaseIcon` (Stipendio), `CoinsIcon` (Entrate extra), `ArrowUUpLeftIcon` (Rimborsi). Sono in `src/config/categories.ts`.

## Mini-grafici di "Vai al mese"

Ogni cella del dialog "Vai al mese" mostra com'è andato il mese, senza aprirlo (change `month-picker-bars`, 0.8.0). Riferimento visivo: `openspec/mockups/0.8.0/1-mese.png`.

- Una barra sola per mese, non tre: in una cella larga circa 100 px tre barre sono illeggibili, una barra impilata dice subito quanto resta. È lunga quanto le entrate del mese: prima Necessità (`--color-primary`), poi Desideri (`--color-chart-soft`), poi la spesa che intacca la quota del Risparmio, a righe rosse come nel riepilogo, infine il vuoto di ciò che resta.
- Calcolo, in `src/features/month/miniBar.ts`. Con `n` e `d` le spese Necessità e Desideri in frazione delle entrate e `cut` = quota Necessità + quota Desideri: `essentials = min(n, cut)`, `pleasure = min(n + d, cut) − essentials`, `over = min(n + d, 1) − cut`, mai sotto zero. Le righe rosse dicono "hai intaccato il risparmio", non "Desideri ha sforato": lo sforamento di un singolo bucket lo dice l'icona. Con entrate a zero la barra non c'è.
- `WarningIcon` rossa in alto a destra quando un budget è superato o il Risparmio è sotto l'obiettivo (gli stati di `budgetRows`).
- Percentuali: quelle attuali per tutti i mesi, come nel riepilogo.
- La barra e la legenda sono il componente `BucketBar` (`src/components/BucketBar.tsx`), lo stesso dei modelli delle Preferenze.
- Tra un tratto e l'altro 2 px del colore di fondo del dialog: Necessità e Desideri affiancati hanno un contrasto di 2,8:1, sotto il 3:1 di WCAG 1.4.11; con lo stacco ogni tratto confina con il fondo. Barra alta `0.75rem`, a pillola, con il bordo `--color-border`.
- Un mese con movimenti ma senza entrate dice "nessuna entrata"; un mese senza movimenti ha solo il nome.
- Sotto la griglia la legenda "Nella barra, da sinistra a destra:" con Necessità, Desideri e Risparmio e i loro colori (il Risparmio è un cerchio vuoto con il bordo). È un'eccezione alla regola 3 dei grafici: nelle celle non c'è spazio per le etichette, e l'ordine scritto evita di affidarsi al solo colore (WCAG 1.4.1).
- Dati: `transactionsInYear(year)` in `db.ts`, letta all'apertura e a ogni cambio di anno. Finché i dati non arrivano le celle mostrano solo il nome; sono alte almeno 64 px, così la griglia non salta.
- Celle: `rounded-field`, bordo `--color-border`; la cella del mese mostrato ha 2 px di bordo primario verso l'interno e fondo `--color-dialog-selected`. Tre colonne finché la cella è larga almeno `3.75rem`, poi due (con il carattere oltre circa il 150%), mai una.
- Nome accessibile: comincia con mese e anno, poi lo stato dei tre bucket con le parole del riepilogo, per esempio "Agosto 2026: Necessità, 160,00 € non spesi; Desideri, 223,00 € oltre il budget; Risparmio, mancano 63,00 €". Senza movimenti "Marzo 2026, nessun movimento", senza entrate "Luglio 2026, nessuna entrata". La barra è `aria-hidden`. Chi cerca un mese passa oltre dopo le prime parole.

## Divisione delle entrate

La pagina Preferenze chiede "Che mese vuoi?" invece di tre numeri da far tornare a 100 (change `preference-models`, 0.8.0). Riferimenti visivi: `openspec/mockups/0.8.0/5-testo-200-e-preferenze.png` e `6-preferenze-e-backup.png`, superati per il pulsante in fondo alla pagina, che non c'è più (change `instant-preferences`).

- Modelli, regolatori e suoni si salvano al tocco, come il tema in "Aspetto": tutte le impostazioni si comportano allo stesso modo. Niente toast: la conferma è lo stato del controllo, che TalkBack legge già. Si resta nella pagina e si esce con Indietro. Le percentuali non modificano i movimenti, cambiano solo gli obiettivi calcolati, quindi una scelta sbagliata si corregge con un altro tocco.
- Tre modelli pronti: Equilibrio 50 / 30 / 20 ("Un po' per tutto", il default), Casa al primo posto 60 / 20 / 20 ("Se affitto o mutuo pesano molto"), Metto da parte 50 / 20 / 30 ("Se stai risparmiando per qualcosa"). Poi "Su misura" ("Decidi tu le percentuali").
- I quattro riquadri sono `label` con un `input type="radio"` nativo in `sr-only`, come il segmented button del form: frecce della tastiera e stato li dà il browser. Il prototipo usa pulsanti con `aria-pressed`, ma la scelta è una sola tra quattro. Il riquadro scelto ha 2 px di bordo primario verso l'interno e il fondo `--color-surface`.
- Ogni modello ha nome, percentuali ("50 / 30 / 20", `aria-hidden`; lo screen reader legge "Necessità 50%, Desideri 30%, Risparmio 20%"), descrizione e una barra `BucketBar` alta 14 px: Necessità, Desideri e il vuoto del Risparmio, con 2 px di stacco come in "Vai al mese". "Su misura" mostra percentuali e barra solo quando è scelto. Sotto i riquadri la legenda dei tratti.
- Il modello non si salva: all'apertura si confrontano le percentuali salvate con i tre modelli, e se nessuno corrisponde è scelto "Su misura". Modello dati e backup non cambiano. Chi arriva a 50 / 30 / 20 con "Su misura" e riapre la pagina ritrova "Equilibrio".
- "Su misura" ricorda i suoi valori finché la pagina è aperta: quelli salvati all'apertura, se non sono di un modello, o gli ultimi impostati con i regolatori. Senza valori da ricordare parte dalle percentuali del modello scelto prima. Mostra due regolatori, Necessità e Desideri, con i pulsanti "Diminuisci" e "Aumenta" (`MinusIcon`, `PlusIcon`, 44 px). Il Risparmio è la differenza fino a 100, scritto sotto come "quello che resta", e non si modifica: la somma è sempre 100, quindi non c'è più un errore sulla somma.
- Regola del multiplo di 5: ogni tocco porta al multiplo di 5 più vicino in quella direzione, quindi 33 diventa 35 o 30. Le percentuali salvate non multiple di 5 restano come sono finché non si tocca il loro regolatore. Necessità e Desideri non superano ciò che resta al Risparmio, che si ferma a 0.
- A 0 e quando il Risparmio è a 0 il pulsante ha `aria-disabled="true"` e non `disabled`, come la freccia della barra del mese: il focus resta sul pulsante, il tocco non fa nulla, il colore è il testo al 38%.
- Il valore di Necessità e Desideri è una regione `aria-live="polite"`: a ogni passo si annuncia solo il nuovo valore. Quella del Risparmio no, altrimenti TalkBack leggerebbe due numeri a ogni tocco.
- Le sezioni della pagina sono due, ognuna con un `h2` in Space Mono, così TalkBack le raggiunge con la navigazione per titoli: "Che mese vuoi?", dentro il `legend` del gruppo dei modelli, e "Suoni". La sezione Suoni è separata da una linea `--color-separator` e ha una riga che dice cosa fanno i suoni ("Un suono breve quando tocchi Aggiungi, Salva ed Elimina."), collegata all'interruttore "Suoni al tocco" con `aria-describedby`. Prima l'interruttore "Suoni" stava sotto i campi delle percentuali, senza titolo, e la pagina sembrava parlare solo di percentuali.

## Spese per categoria

La vista Categorie risponde a "dove sono finiti i soldi" (change `month-details`, 0.8.0). Riferimento visivo: `openspec/mockups/0.8.0/2-categorie-e-inizio-mese.png`.

- Titolo "Hai speso X" (`h2`, Space Mono) e sotto "In N categorie. Percentuali sul totale speso." ("In 1 categoria." con una sola).
- Un solo elenco, non diviso per bucket: la prima voce è la categoria più alta in assoluto. Ogni riga ha l'icona da 44 px, il nome con sotto il bucket, e a destra l'importo con sotto la percentuale. Righe separate da una linea `--color-separator`. I totali per bucket restano nel riepilogo sopra le tab ("Spesi X su Y").
- Percentuale sul totale speso, arrotondata all'intero; sotto lo 0,5% "meno dell'1%" (`shareLabel` in `summary.ts`). Le percentuali possono sommare 99 o 101: è accettato.
- Si vedono le prime cinque. Se ce ne sono altre, l'ultima riga è un `button` con `aria-expanded`: "Altre 7 categorie" (con sei categorie "Un'altra categoria") con il totale e la percentuale del resto, calcolata sulla somma e non sommando gli arrotondamenti. Aperto dice "Mostra solo le prime 5". È lo stesso pulsante nei due stati, in fondo all'elenco: il focus resta su di lui. Cambiando mese l'elenco si richiude.
- Prima c'erano barre orizzontali in due sezioni, Necessità e Desideri, su una scala unica (100% = spese del mese), senza percentuali. Con una sola lista ordinata la lunghezza ripeterebbe l'ordine, mentre la percentuale dice quanto pesa la voce senza sommare a mente.

## Regole per i grafici

Sintesi dei principi di *Data storytelling* (Cole Nussbaumer Knaflic, Apogeo, 2016). Valgono per ogni grafico di Kokufin: le barre del riepilogo del mese e i mini-grafici di "Vai al mese", con le eccezioni motivate scritte qui sotto. Dalla 0.8.0 (`month-details`) le spese per categoria non sono più un grafico a barre ma una classifica con numeri (vedi "Spese per categoria"): per lei valgono le regole su ordine, etichette, colore, titolo e testo. Le statistiche rimandate a dopo la v1 (andamento nel tempo, confronto tra mesi) si progettano con le stesse regole.

1. **La forma segue il confronto.** L'occhio confronta bene lunghezze che partono dalla stessa linea di base e male angoli e aree, quindi niente grafici a torta né a ciambella, che hanno lo stesso difetto. Niente effetti 3D e niente secondo asse verticale. Con una sola informazione basta il numero scritto in grande: nel riepilogo del mese quanto resta è il numero, e la barra lo accompagna. Per le quote delle categorie basta la classifica: in una sola lista ordinata la lunghezza di una barra ripeterebbe l'ordine, e la percentuale dice il peso sul totale. Per gli andamenti nel tempo, in futuro, si userà una linea. Le barre del mese hanno come scala le entrate del mese, uguale per Necessità e Desideri, e una tacca segna il budget. Il Risparmio non ha barra: è un solo numero.
2. **Barre oneste.** Ogni barra parte da zero e la sua lunghezza è proporzionale al valore. La scala è fissa e unica per tutta la vista: due barre della stessa lunghezza valgono lo stesso importo. Nella classifica delle categorie le voci sono ordinate dal valore più alto al più basso, perché l'ordine dice già qual è la categoria che pesa di più. Le categorie senza spese nel mese non compaiono.
3. **Etichette dirette, niente legenda.** Nella classifica il nome della categoria è scritto accanto alla sua icona, con sotto il bucket, e importo e percentuale a destra sulla stessa riga. L'icona accompagna il nome e non lo sostituisce: aiuta a trovare una categoria senza leggere tutta la lista, ed è la stessa dell'elenco movimenti. Il suo cerchio colorato è l'unica eccezione alla regola 6. Non servono legenda, asse dei valori né griglia, perché i numeri sono già scritti. Il lettore non deve spostare lo sguardo tra grafico e legenda. Unica eccezione: i mini-grafici di "Vai al mese" hanno una legenda sotto la griglia, perché nelle celle non c'è spazio per le etichette e i valori stanno nel mese (vedi la sezione sui mini-grafici di "Vai al mese"). I valori sono sempre visibili, non stanno in un tooltip, perché sul telefono non esiste il passaggio del mouse.
4. **Il colore guida l'attenzione.** Si usa una sola tinta, in due intensità, che distinguono i bucket in tutta l'app: Necessità `#5C3A21`, Desideri `#B07C52` (vedi "Colore dei bucket" nella spec `appearance`). Il colore non porta mai un significato da solo: ogni barra ha il suo nome, e nella classifica il bucket è scritto sotto la categoria. Le categorie non hanno un colore proprio, perché le distinguono già posizione, etichetta e icona. La parte oltre il budget è a righe diagonali nel rosso Errore, con icona e testo.
5. **Il titolo dice ciò che il grafico non mostra.** Un titolo con il messaggio serve solo se aggiunge un'informazione che il grafico non rende già evidente. Una frase che ripete la voce più alta (per esempio "In Desideri pesa di più Ristoranti: 42%") è ridondante: l'ordine lo dice già. Nella classifica delle categorie il titolo è il totale speso, "Hai speso X", che altrimenti andrebbe sommato a mente e che fa da base alle percentuali.
6. **Meno disordine.** Niente bordi, ombre, sfondi colorati, effetti o animazioni decorative, e nessun elemento che non porti informazione. Tutto è allineato a sinistra su un unico asse. Uniche linee ammesse: quelle sottili (`#E6DFD6`) tra le righe della classifica, che tengono insieme nome e importo della stessa categoria, e nelle barre del mese il bordo della barra, che dice dove finiscono le entrate, e la tacca, che dice il budget. Nelle barre del mese sono ammesse anche le righe diagonali della parte oltre il budget, il riquadro del Risparmio, che lo separa dai bucket da spendere, e la transizione quando cambiano le entrate: portano un'informazione, lo stato, il diverso ruolo del Risparmio e il cambio di scala. Lo spazio bianco tra una riga e l'altra è maggiore dello spazio tra il testo e la sua barra, così ogni etichetta si legge insieme alla propria barra (principio di prossimità). Il testo è sempre orizzontale, e le barre orizzontali permettono nomi lunghi senza ruotarli.
7. **Gerarchia del testo.** Il titolo della vista è il testo più grande (Space Mono). Nome della categoria e importo hanno lo stesso corpo, in `#1F1A16` e in grassetto (Work Sans 600); bucket e percentuale sono più piccoli (`0.875rem`), in `--color-text-tertiary`. Le dimensioni sono in `rem`.

## Accessibilità

L'accessibilità non è una rifinitura finale: è un requisito di ogni schermata e di ogni componente, e si controlla durante lo sviluppo. Gli scenari verificabili sono in `specs/accessibility/spec.md`.

- Standard di riferimento: WCAG 2.2 livello AA. Assunzione: è il livello da rispettare, e le WCAG si applicano al contenuto web dentro la WebView di Capacitor. Il comportamento con TalkBack si verifica a mano su telefono.
- Dialog letti una volta sola (change `talkback-dialog`, 0.8.0): la WebView annuncia un dialog quando compare e di nuovo quando il focus ci entra, e TalkBack lo leggerebbe due volte. `ModalDialog` compare quindi senza ruolo e dopo 150 ms riceve insieme `role="dialog"` e focus. Il `<dialog>` nativo non lo permette, perché `showModal()` sposta subito il focus. I dialog nuovi usano `ModalDialog`. Provato il 2026-12-31 con Android 15, WebView 159 e TalkBack 17.2.
- Si usa HTML semantico prima di ARIA: `button`, `label`, `input`, `h1`–`h3`, `ul`. ARIA solo dove l'HTML nativo non basta.
- Le dimensioni dei testi sono in `rem`, così seguono le impostazioni di carattere del telefono.
- Contrasti della palette: i valori indicati nel design system sono calcolati con la formula WCAG. Nei grafici e nella classifica delle categorie il significato non dipende dal colore: categoria, bucket, importo e percentuale sono scritti in testo.
- I rapporti di contrasto si misurano di nuovo con uno strumento sui colori effettivamente usati, non si stimano a occhio.
