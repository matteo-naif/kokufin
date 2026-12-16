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
- Base UI (`@base-ui/react`, componenti senza stile) per il menu a tendina delle categorie, l'unico che ha bisogno di icone nelle voci. Gli stili sono le classi Tailwind del design system.
- wouter per il routing, con indirizzi nella forma `#/` (`useHashLocation`): l'APK carica l'app da file locali, senza un server che risponda agli altri percorsi. Serve soprattutto al tasto Indietro di Android, che segue la cronologia della WebView grazie a `@capacitor/app` (vedi "Plugin nativi").
- sonner per i toast di conferma, con lo stile del design system (classi Tailwind, testi in `rem`). Gli errori di validazione non vanno nei toast: restano scritti accanto ai campi. I toast si chiudono con uno swipe a sinistra, a destra o in basso (`swipeDirections`): per `bottom-center` sonner accetterebbe solo il basso, che l'utente non scopre.
- Barre orizzontali in HTML e CSS per il grafico di ripartizione e griglia CSS per il waffle del mese. Nessuna libreria di grafici: Recharts non serve più.
- Capacitor per generare un APK da installare a mano, senza pubblicare online.
- Vitest per i test, in due progetti (`vite.config.ts`): `unit`, su Node e jsdom, per tutti i test (`npm test`); `browser`, in Chromium con Playwright (`@vitest/browser-playwright`), per gli screenshot dei file `*.browser.test.tsx` (`npm run test:screenshots`). Gli screenshot di riferimento stanno in `__screenshots__/` accanto ai test. Playwright e Chromium servono solo in sviluppo e non entrano nell'APK.
- Font inclusi nell'app con `@fontsource/space-mono` e `@fontsource/work-sans`, così funzionano offline.
- Icone dal pacchetto `@phosphor-icons/react`: nel bundle entrano solo le icone importate, quindi funzionano offline.
- Suoni dei pulsanti dal pacchetto Interface Sounds di Kenney (https://kenney.nl/assets/interface-sounds), in licenza CC0: nessun credito obbligatorio. I file OGG scelti (pochi KB l'uno) sono in `public/sounds/`, che Vite copia in `dist/`, quindi funzionano offline. Li riproduce `playSound` (`src/lib/sound.ts`) con un `HTMLAudioElement` per suono, senza librerie. `playSound` non legge le impostazioni: il controllo di `soundsEnabled` lo fa chi chiama, così `lib/` resta senza accesso ai dati. Se la WebView rifiuta la riproduzione il suono si perde e l'azione prosegue.

## Plugin nativi

### Tasto Indietro

Senza plugin il tasto Indietro di Android chiude l'activity, quindi l'app, da qualunque vista: Capacitor da solo non segue la cronologia della WebView. Il plugin ufficiale `@capacitor/app` intercetta il tasto. Senza listener torna indietro nella WebView, ma quando la cronologia è vuota non fa nulla e l'app non si chiude più. Per questo `main.tsx` registra un listener `backButton`: con cronologia esegue `history.back()`, così wouter riceve l'evento come per il tasto del browser; senza cronologia (la schermata del mese) chiude l'app con `exitApp()`. Se è aperta la lista di un menu a tendina (`role="listbox"` con `data-open`), prima di tutto la chiude con un Esc all'elemento con il focus, che Base UI gestisce. Conta solo la lista aperta: dopo la prima apertura Base UI la lascia nel DOM con `data-closed`, e senza questo controllo Indietro manderebbe Esc all'infinito e non tornerebbe più al mese. Altrimenti, se c'è un `<dialog>` aperto, lo chiude con `close()`, come "Annulla". In tutti e due i casi si ferma lì: su Android Indietro chiude prima ciò che sta sopra. La logica è in `src/lib/backButton.ts`, così si può testare. Nel browser l'evento non scatta.

### Esporta

Nell'APK la WebView non supporta `navigator.share` con file né `<a download>`, quindi "Esporta" non può usare il percorso del browser.

- "Esporta" apre la finestra di sistema "Salva con nome" (Storage Access Framework, `ACTION_CREATE_DOCUMENT`) con il nome del file già compilato. L'utente sceglie la cartella (Download, Documenti, Drive…) e ritrova il file. Non servono permessi di memoria.
- Il foglio di condivisione (`@capacitor/share`) è stato scartato: serve a mandare il file a un'altra app, e il salvataggio sul telefono compare solo se un'app lo offre. Scrivere in automatico in Download con `@capacitor/filesystem` neppure: da Android 11 la memoria condivisa ha regole più strette e l'utente non sa dove finisce il file.
- Nessun plugin ufficiale di Capacitor apre questa finestra, quindi c'è un plugin locale: `SaveFilePlugin.java` in `android/app/src/main/java/it/matteonaif/kokufin/`, registrato in `MainActivity`. Il metodo `save({ name, data })` scrive il testo nel file scelto e risponde `{ saved: true }`, oppure `{ saved: false }` se l'utente chiude la finestra. Il lato TypeScript è `src/features/backup/saveFile.ts`.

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

## Icona e splash screen

I sorgenti grafici sono in `assets/`: `icon-vector.svg` (il simbolo), `icon-foreground.png` e `icon-only.png` (1024×1024). Le risorse Android sono fatte a mano, senza generatori:

- Icona adattiva (Android 8+): lo sfondo è il colore `ic_launcher_background` (`#5C3A21`, il primario), il primo piano è il vettore `drawable/ic_launcher_foreground.xml`, con i tracciati copiati da `icon-vector.svg`. Il vettore resta nitido a ogni densità, e un solo file sostituisce i PNG per densità.
- Icona per Android 7 (`mipmap-*/ic_launcher.png` e `ic_launcher_round.png`): PNG ricavati da `icon-only.png`, quadrato e tondo.
- Splash: il tema `AppTheme.NoActionBarLaunch` usa gli attributi di `core-splashscreen`, con lo sfondo bianco dell'app e al centro `drawable/splash_icon.xml` (un cerchio primario con il simbolo). Da Android 12 lo splash lo disegna il sistema, prima la libreria, con gli stessi attributi. Le immagini `splash.png` di Capacitor sono state tolte.
- Scartato `@capacitor/assets`: rimpicciolisce il primo piano con un inset del 16,7% partendo da PNG piccoli, quindi l'icona esce sgranata, e richiede uno sfondo in PNG anche quando è un colore pieno.

## Struttura del codice

Il codice è organizzato per feature. Ogni feature ha una cartella in `src/features/` con le sue schermate, la logica che usa solo lei e i test accanto ai file:

- `month/`: vista del mese (`MonthScreen`), waffle del mese (`MonthWaffle`, con l'assegnazione delle caselle e i testi di stato in `waffle.ts`), ripartizione per categoria (`CategoryBreakdown`), calcoli del mese (`summary.ts`) e swipe per cambiare mese (`useMonthSwipe.ts`).
- `transactions/`: form di inserimento e modifica (`TransactionForm`) e menu delle categorie (`CategorySelect`).
- `backup/`: esportazione e ripristino (`BackupScreen`, `backup.ts`, `saveFile.ts`).
- `settings/`: indice delle impostazioni (`SettingsScreen`) e preferenze (`PreferencesScreen`).

Il codice usato da più feature resta fuori da `features/`:

- `src/components/`: componenti di interfaccia generici, anche se oggi li usa una sola feature.
- `src/data/`: database (`db.ts`): modelli, tabelle e query.
- `src/lib/`: funzioni senza accesso ai dati: importi (`money.ts`), date, mesi e mese chiuso (`dates.ts`), riproduzione dei suoni (`sound.ts`), tasto Indietro di Android (`backButton.ts`).
- `src/config/`: categorie e bucket.

`App.tsx` collega le feature alle rotte.

## Modello dati

- `Transaction`: `id`, `date` (ISO `YYYY-MM-DD`), `amountCents` (intero, sempre positivo), `kind` (`income` | `expense`), `categoryId`, `note?`.
- `Settings`: `idealPct` con tre valori (`essentials`, `pleasure`, `savings`) la cui somma è 100. Default 50 / 30 / 20 (fino alla 0.6.0 era 30 / 20 / 50: le percentuali già salvate restano). `soundsEnabled` (booleano), default `true`.
- Il mese non è salvato: si ricava dalla data del movimento.
- I risparmi non si registrano: si calcolano. Risparmio del mese = entrate − spese Necessità − spese Desideri. Il valore può essere negativo, quando le spese superano le entrate.
- Le categorie di spesa appartengono solo a Necessità (`essentials`) o Desideri (`pleasure`).

## Categorie

Definite in `src/config/categories.ts`, con `id` stabili e `name` modificabili. Gli `id` non si cambiano mai, così i movimenti salvati restano validi quando si rinomina una categoria. Le categorie delle entrate sono in `INCOME_CATEGORIES` nello stesso file.

Ogni categoria ha un'icona Phosphor fissa, nel campo `icon` accanto a `id` e `name`; `CATEGORY_ICON` la ricava dall'`id`, come `CATEGORY_NAME` il nome. Tutte le viste la mostrano con `CategoryIcon` (`src/components/CategoryIcon.tsx`), che con un `id` sconosciuto non mostra nulla. L'icona non va nei dati salvati né nel backup. Compare a sinistra delle righe dell'elenco movimenti, prima del nome nella vista Categorie e nel menu del form. È sempre decorativa: il nome della categoria resta scritto.

Nel form del movimento la categoria si sceglie con un menu a tendina di Base UI (`CategorySelect`), con l'etichetta visibile "Categoria" e il testo iniziale "Scegli una categoria". Le spese sono divise in due gruppi con il nome del bucket, così chi registra vede dove va la spesa. Ogni voce ha icona, nome e una spunta sulla voce scelta, ed è alta almeno 44 px; il campo chiuso mostra icona e nome della categoria scelta, con il chevron in fondo a destra. La lista si apre sotto il campo.

Prima le categorie erano chip (i *filter chip* di Material 3): tutte visibili e scelte con un tocco. La prova con TalkBack li ha scartati: ogni chip è un elemento a sé, e per arrivare a data, nota e Salva bisognava scorrere tutte le 13 categorie di spesa. Poi c'era un `<select>` nativo, che per TalkBack è un solo elemento ma non può mostrare icone nelle voci. Il menu di Base UI tiene il campo chiuso come un solo elemento e mostra le icone. Prima di adottarlo è stato provato sul telefono con TalkBack (change `category-icons`, 2026-12-12): campo letto come "Categoria" e valore, voci e gruppi annunciati, Indietro che chiude la lista, lista che scorre con il carattere al massimo. Due accorgimenti vengono da quella prova:

- Base UI mette `aria-hidden` sul titolo del gruppo e lo usa solo come nome del gruppo, che TalkBack non legge. Il titolo è reso senza `aria-hidden`, così si sente scorrendo la lista. Con `aria-hidden="false"` TalkBack lo legge lo stesso, ma axe segnala `aria-required-children`: per questo l'attributo si toglie del tutto.
- La lista si apre dentro il componente, quindi dentro `<main>`, e non in fondo a `<body>`: altrimenti il suo testo resta fuori dai landmark (regola `region` di axe).

Il tipo (Spesa o Entrata) si sceglie con un *segmented button* di Material 3: due segmenti a tutta larghezza, ciascuno largo metà riga, quindi facili da toccare. Sono radio nascosti alla vista, e il segmento scelto ha sfondo primario e `CheckIcon`, come in Material: il colore non è l'unico segnale. Con due soli valori TalkBack passa da due elementi, quindi non serve un select. Le tab non vanno bene, perché in Material passano da una vista all'altra e non scelgono un valore. Lo switch nemmeno, perché è fatto per acceso/spento e non per due valori con un nome.

## Waffle del mese

Il riepilogo del mese è un waffle: 100 caselle che valgono insieme le entrate del mese. Ha preso il posto delle tre barre dei bucket (change `add-monthly-waffle-50-30-20`, 2026-12-14). Una sola figura mostra quanto è stato speso, in quale zona, quanto resta e lo sforamento di una zona nell'altra, che con tre barre separate andava sommato a mente.

- Nei testi visibili i bucket si chiamano "Necessità", "Desideri" e "Risparmio" (`name` in `BUCKETS`), in tutta l'app.
- `ideale = percentuale × entrate del mese` (`idealCents`): è il budget della zona.
- 1 casella = entrate ÷ 100. Sopra la griglia ci sono le entrate e "1 casella = X €". Il mese non si ripete: è il titolo della schermata.
- Tre zone, in ordine Necessità, Desideri, Risparmio, di tante caselle quanto vale la percentuale delle impostazioni. Ogni zona comincia su una riga nuova di 10 caselle, con l'intestazione sopra (nome · percentuale e importo) e il testo di stato sotto. Con percentuali multiple di 10 le zone formano la griglia 10×10.
- Riempimento esatto, senza arrotondare: una zona occupa tante caselle quanto vale spesa ÷ valore di una casella dalla sua prima casella, e l'ultima si riempie da sinistra per la parte frazionaria. Gli importi scritti vengono sempre dai movimenti, mai dalle caselle.
- Sforamento a cascata: le caselle oltre il budget di una zona vanno nelle prime caselle con spazio libero delle zone successive, prima quelle di Necessità e poi quelle di Desideri, e solo quando quelle sono piene ricominciano dall'inizio della griglia. Sono a righe diagonali. Una casella in parte piena riceve accanto il segmento successivo, così nessuna frazione resta senza posto.
- Le funzioni sono pure, in `src/features/month/waffle.ts`: `assignSquares` restituisce zone e segmenti di ogni casella, `zoneTexts` i valori dei testi in centesimi. Il componente le disegna soltanto.
- Necessità e Desideri: "Restano Z", con Z il minore tra budget − speso e entrate − tutte le spese, mai sotto zero: le entrate sono una sola e il testo non dà un permesso che le entrate non coprono. Se lo speso supera il budget: `WarningIcon` e "Z oltre il P%".
- Risparmio, mese aperto: "Rimasto finora Z" (entrate − tutte le spese, anche negativo) e "Zona risparmio intatta" o "Zona risparmio intaccata di Z", con Z le spese oltre i budget di Necessità e Desideri, al massimo il budget del Risparmio.
- Risparmio, mese chiuso: "Risparmio Z" e "P% delle entrate, obiettivo raggiunto" o "sotto il Q%". P è troncata all'intero, così 19,8% non si legge 20%; il confronto con l'obiettivo è esatto. A mese chiuso tutto il crema, anche nelle zone Necessità e Desideri, è risparmio.
- Un mese è chiuso dal giorno dopo il suo ultimo giorno (`isMonthClosed` in `src/lib/dates.ts`). Un movimento salvato con la data in un mese chiuso mostra il toast "Movimento salvato. Mese aggiornato: <mese anno>".
- Spese oltre le entrate: sezione "Oltre le entrate" sotto la griglia, con al massimo una riga di 10 caselle rosse e sempre il testo "+Z oltre le entrate" con `WarningIcon`.
- Con entrate pari a zero non c'è scala: 100 caselle vuote a bordo tratteggiato, "Spese registrate: Z. Aggiungi le entrate del mese per vedere la divisione." e il pulsante "Aggiungi entrata", che apre il form con il tipo Entrata (il tipo passa nello state della cronologia, in `NavState.kind`). Nessuna stima dai mesi precedenti.
- Le caselle sono rettangoli 2:1, larghi il doppio della loro altezza: con caselle quadrate il waffle era alto circa 700 px a 360 di larghezza, così la griglia è alta la metà. Il conteggio resta onesto, perché tutte le caselle hanno la stessa area. Su una casella bassa il riempimento dal basso si leggerebbe male, quindi le caselle si riempiono da sinistra.
- Quando cambiano le entrate i segmenti passano alla nuova larghezza con una transizione di 300 ms, tolta con la riduzione delle animazioni.
- Accessibilità: griglie e testi visibili sono nascosti alle tecnologie assistive, e ogni zona ha una sola frase `sr-only`, per esempio "Necessità, 1.100,00 € su 1.000,00 €, 100,00 € oltre il 50%". Zone e caselle non sono controlli: il tocco non fa nulla.

## Design system

- Tema chiaro, palette monocromatica: neutri caldi più un marrone, in linea con il riso del nome.
- Primario `#5C3A21` (marrone scuro). Contrasto 10,09:1 su bianco, e lo stesso valore con testo bianco sul primario.
- Tinte del marrone per i grafici: `#5C3A21` (10,09:1 su bianco) e `#B07C52` (3,59:1). Entrambe superano il 3:1 su bianco richiesto per i grafici. Il loro uso è descritto in "Regole per i grafici".
- Neutri: `#FFFFFF` (sfondo), `#F7F3EE` (superfici), `#E6DFD6` (separatori e fondo delle barre), `#5A5148` (testo secondario: 7,76:1 su bianco, 7,03:1 su `#F7F3EE`, 5,87:1 su `#E6DFD6`), `#1F1A16` (testo principale: 17,25:1 su bianco).
- `#857768` per i bordi dei campi e dei componenti: 4,34:1 su bianco, 3,93:1 su `#F7F3EE`, 3,29:1 su `#E6DFD6`, quindi supera il 3:1 su tutti gli sfondi della palette. Non si usa per il testo, perché 4,34:1 non raggiunge 4,5:1.
- Colori semantici, presi dalla palette di Tailwind, per i messaggi all'utente come i toast. Sono l'unica eccezione alla palette monocromatica e non si usano per bucket e grafici. Per ogni significato una tinta 800 per testo, icona e bordo e una tinta 50 per lo sfondo:
  - Successo `#166534` su `#F0FDF4` (6,81:1; 7,13:1 su bianco).
  - Errore `#991B1B` su `#FEF2F2` (7,60:1; 8,31:1 su bianco).
  - Avviso `#92400E` su `#FFFBEB` (6,84:1; 7,09:1 su bianco).
  - Informazione `#1E40AF` su `#EFF6FF` (8,01:1; 8,72:1 su bianco).
  Come per gli stati dei bucket, il significato non è affidato al colore: ogni messaggio ha testo e icona.
- Gli errori di validazione restano accanto al campo, non nei toast, in un riquadro con i colori Errore (testo e bordo `#991B1B`, sfondo `#FEF2F2`) e `WarningCircleIcon`: è il componente `ErrorMessage` (`src/components/ErrorMessage.tsx`). Il campo non valido ha il bordo `#991B1B` (8,31:1 su bianco).
- Il verde Successo `#166534` (7,13:1 su bianco) colora anche gli importi delle entrate nell'elenco movimenti. Le uscite restano nel colore del testo: il rosso farebbe sembrare ogni spesa un errore e toglierebbe forza all'unico avviso vero, lo sforamento di un bucket. Il significato non dipende dal colore, perché ogni importo ha il segno "+" o "−".
- Titoli in Space Mono, testi in Work Sans.
- Con una sola tinta non si può affidare lo stato al colore. Lo sforamento di una zona usa sempre un testo e un'icona, oltre alle righe diagonali delle caselle.
- Colori del waffle, token `--color-waffle-*` in `src/index.css`. Tema chiaro: Necessità `#5C3A21`, Desideri `#B07C52`, caselle vuote `#F3EDE4` con bordo `#B07C52` al 50%, righe diagonali nel colore della zona e in `#F3EDE4`, oltre le entrate il rosso Errore `#991B1B`. Tema scuro, nel blocco `.dark` che attiverà il change `dark-theme`: Necessità `#F3EDE4`, Desideri `#B07C52`, caselle vuote con il solo bordo, righe nel colore della zona e nello sfondo, perché crema su crema non si vedrebbe.
- Il rosso Errore ha un secondo uso oltre ai messaggi: le spese oltre le entrate nel waffle, che sono un pericolo vero.
- Contrasti del waffle, misurati con la formula WCAG il 2026-12-14: `#5C3A21` contro `#B07C52` 2,81:1, una scelta consapevole compensata da spazio tra le caselle, intestazioni di zona e testi; righe `#5C3A21`/`#F3EDE4` 8,67:1, righe `#B07C52`/`#F3EDE4` 3,08:1; `#991B1B` su bianco 8,31:1. Il bordo delle caselle vuote (`#B07C52` al 50%) è 1,77:1 su bianco e 1,68:1 sul crema, e il crema su bianco 1,16:1: sotto il 3:1 di WCAG 1.4.11, accettato perché il rimasto è sempre scritto nel testo di ogni zona e la griglia è nascosta alle tecnologie assistive. Nel tema scuro, su `#1F1A16` (sfondo provvisorio usato negli screenshot): crema 14,82:1, `#B07C52` 4,81:1, crema contro `#B07C52` 3,08:1, bordo dei vuoti 2,17:1. Da rimisurare quando `dark-theme` fissa lo sfondo.
- Layout pensato per il telefono: una colonna, bersagli di tocco di almeno 44 px.
- Un solo raggio per gli angoli: 0,25rem (`rounded`), per campi, pulsanti, FAB, segmented button, dialog, toast e barre. Angoli più tondi o a pillola davano a ogni componente una forma diversa, e un elemento a tutta larghezza diventava un "pillolone". Unica eccezione lo switch, che resta tondo: lo stato si legge dalla posizione del cerchio, e con angoli squadrati sembrerebbe una casella. Anche il FAB ha 0,25rem e non gli angoli da 16 dp di Material: sull'aspetto vale il design system, come dicono le linee guida di interfaccia.

## Linee guida di interfaccia

- Per i pattern di interazione e i componenti si seguono le linee guida di Material Design 3 (https://m3.material.io/): navigazione, pulsanti, FAB, dialoghi, tab, comportamento allo scroll, misure e spaziature dei componenti. Su Android sono le convenzioni che l'utente già conosce.
- L'aspetto visivo resta quello del design system di Kokufin: palette, font, icone Phosphor e bersagli di tocco. Dove Material e il design system divergono su colori, tipografia o icone, vale il design system.
- Quando una scelta si discosta da Material, la spec che la descrive ne spiega il motivo.

## Icone

- Tutte le icone vengono dalla famiglia Phosphor (https://phosphoricons.com/), tramite `@phosphor-icons/react`. Niente SVG disegnati a mano né icone di altre librerie.
- Si importano i nomi con il suffisso `Icon` (per esempio `GearIcon`): quelli senza suffisso sono deprecati.
- Peso `bold`, dimensione `1.25rem`, colore del testo (`currentColor`). Questi valori e `aria-hidden` sono fissati una volta sola da `IconProvider` (`src/components/IconProvider.tsx`), usato in `App`: le singole icone non li ripetono.
- L'icona non porta mai da sola un significato: il nome accessibile lo dà il pulsante (`aria-label`) o il testo accanto, come per gli stati dei bucket.
- Icone in uso: `GearIcon` (impostazioni), `PlusIcon` (aggiungi movimento), `CaretLeftIcon` e `CaretRightIcon` (mese precedente e successivo, anno precedente e successivo nel dialog "Vai al mese", voci dell'indice impostazioni), `ArrowLeftIcon` (indietro), `CaretDownIcon` (titolo del mese, che apre "Vai al mese"), `WarningIcon` (sforamento di una zona del waffle e spese oltre le entrate), `WarningCircleIcon` (errori di validazione accanto ai campi), `CaretDownIcon` anche nel menu delle categorie, `CheckIcon` sulla voce scelta del menu. Le righe dell'elenco movimenti usano `CaretRightIcon` come *trailing icon* di Material, per dire che la riga si apre, e l'icona della categoria come *leading icon*.
- Icone delle categorie, una per categoria e tutte diverse: `HouseIcon` (Casa), `LightningIcon` (Bollette), `ShoppingCartIcon` (Spesa alimentare), `BusIcon` (Trasporti), `FirstAidKitIcon` (Salute), `WifiHighIcon` (Telefono e internet), `ShieldCheckIcon` (Assicurazioni), `ForkKnifeIcon` (Ristoranti), `TicketIcon` (Svago), `AirplaneIcon` (Viaggi), `TShirtIcon` (Abbigliamento), `ArrowsClockwiseIcon` (Abbonamenti), `GiftIcon` (Regali), `BriefcaseIcon` (Stipendio), `CoinsIcon` (Entrate extra), `ArrowUUpLeftIcon` (Rimborsi). Sono in `src/config/categories.ts`.

## Regole per i grafici

Sintesi dei principi di *Data storytelling* (Cole Nussbaumer Knaflic, Apogeo, 2016). Valgono per ogni grafico di Kokufin: la ripartizione per categoria e il waffle del mese, con le eccezioni motivate scritte qui sotto. Le statistiche rimandate a dopo la v1 (andamento nel tempo, confronto tra mesi) si progettano con le stesse regole.

1. **La forma segue il confronto.** Per confrontare le quote delle categorie si usano barre orizzontali. L'occhio confronta bene lunghezze che partono dalla stessa linea di base e male angoli e aree, quindi niente grafici a torta né a ciambella, che hanno lo stesso difetto. Niente effetti 3D e niente secondo asse verticale. Con una sola informazione basta il numero scritto in grande. Per gli andamenti nel tempo, in futuro, si userà una linea. Eccezione: il waffle del mese. Non chiede di confrontare aree libere, ma caselle tutte uguali che si contano; mostra in una figura la parte sul tutto (le entrate) e lo sforamento da una zona all'altra, che le barre separate non mostravano.
2. **Barre oneste.** Ogni barra parte da zero e la sua lunghezza è proporzionale al valore. La scala è fissa e unica per tutta la vista: 100% della larghezza sono le spese totali del mese, quindi la lunghezza è la quota sulle spese del mese. Due barre della stessa lunghezza valgono lo stesso importo anche se stanno in sezioni diverse: con una scala per sezione l'occhio confronterebbe lunghezze che non si possono confrontare. Le barre sono ordinate dal valore più alto al più basso, perché l'ordine dice già qual è la categoria che pesa di più. Le categorie senza spese nel mese non compaiono.
3. **Etichette dirette, niente legenda.** Il nome della categoria è scritto sopra la sua barra, preceduto dalla sua icona nello stesso colore, e l'importo a destra sulla stessa riga. L'icona accompagna il nome e non lo sostituisce: aiuta a trovare una categoria senza leggere tutta la lista, ed è la stessa dell'elenco movimenti. È l'unica eccezione alla regola 6. Niente percentuali: con una sola scala ripeterebbero la lunghezza della barra e aggiungerebbero un secondo numero da leggere per ogni riga. Non servono legenda, asse dei valori né griglia, perché i numeri sono già scritti. Il lettore non deve spostare lo sguardo tra grafico e legenda. I valori sono sempre visibili, non stanno in un tooltip, perché sul telefono non esiste il passaggio del mouse.
4. **Il colore guida l'attenzione.** Si usa una sola tinta, in due intensità. La barra della categoria più alta della vista è `#5C3A21`. Le altre sono `#B07C52`. Il colore non distingue le categorie, perché lo fanno già posizione ed etichetta, e nessun significato dipende solo dal colore. Nel waffle le due intensità distinguono Necessità e Desideri, che stanno anche in zone separate con il loro nome; lo sforamento è a righe e le spese oltre le entrate in rosso Errore, con il testo.
5. **Il titolo dice ciò che il grafico non mostra.** Un titolo con il messaggio serve solo se aggiunge un'informazione che il grafico non rende già evidente. Una frase che ripete la barra più lunga (per esempio "In Desideri pesa di più Ristoranti: 42%") è ridondante: ordine e colore lo dicono già. Nella ripartizione per categoria ogni sezione ha come titolo il nome del bucket, e accanto il totale speso, che altrimenti andrebbe sommato a mente.
6. **Meno disordine.** Niente bordi, ombre, sfondi colorati, effetti o animazioni decorative, e nessun elemento che non porti informazione. Tutto è allineato a sinistra su un unico asse. Uniche linee ammesse: quella sottile (`#E6DFD6`) sotto la riga del titolo di sezione, che collega il nome del bucket a sinistra al totale a destra, e nel waffle il bordo delle caselle, che dice quante caselle restano. Nel waffle sono ammesse anche le righe diagonali dello sforamento e la transizione delle caselle quando cambiano le entrate: portano un'informazione, lo sforamento e il cambio di scala. Lo spazio bianco tra una riga e l'altra è maggiore dello spazio tra il testo e la sua barra, così ogni etichetta si legge insieme alla propria barra (principio di prossimità). Lo spazio tra le barre è minore del loro spessore. Il testo è sempre orizzontale, e le barre orizzontali permettono nomi lunghi senza ruotarli.
7. **Gerarchia del testo.** Il titolo della sezione è il testo più grande (Space Mono). Nome della categoria e valori hanno lo stesso corpo, in `#1F1A16`. Il totale del bucket accanto al titolo è in `#5A5148` e in grassetto (Work Sans 600), per distinguerlo dagli importi delle categorie. Le dimensioni sono in `rem`.

## Accessibilità

L'accessibilità non è una rifinitura finale: è un requisito di ogni schermata e di ogni componente, e si controlla durante lo sviluppo. Gli scenari verificabili sono in `specs/accessibility/spec.md`.

- Standard di riferimento: WCAG 2.2 livello AA. Assunzione: è il livello da rispettare, e le WCAG si applicano al contenuto web dentro la WebView di Capacitor. Il comportamento con TalkBack si verifica a mano su telefono.
- Si usa HTML semantico prima di ARIA: `button`, `label`, `input`, `h1`–`h3`, `ul`, `dialog`. ARIA solo dove l'HTML nativo non basta.
- Le dimensioni dei testi sono in `rem`, così seguono le impostazioni di carattere del telefono.
- Contrasti della palette: i valori indicati nel design system sono calcolati con la formula WCAG. Nel grafico il significato non dipende dal colore: categoria e importo sono scritti in testo.
- I rapporti di contrasto si misurano di nuovo con uno strumento sui colori effettivamente usati, non si stimano a occhio.
