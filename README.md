# Kokufin

Kokufin è un'app Android per tenere i conti di casa mese per mese. Registri ogni entrata e ogni spesa con la sua categoria, e l'app ti dice quanto hai speso, dove sono finiti i soldi e quanto puoi ancora spendere.

I dati restano sul telefono: niente account, niente server, niente connessione richiesta.

> Il nome viene dal *koku*, l'antica unità giapponese pari al riso che sfama una persona per un anno: l'idea di "quanto basta". *Fin* sta per finanza.

## Come funziona

Il denaro del mese è diviso in tre parti, dette *bucket*:

| Bucket | Cosa contiene | Quota ideale (predefinita) |
|---|---|---|
| Necessità | casa, bollette, spesa alimentare, trasporti, salute… | 50% delle entrate |
| Desideri | ristoranti, svago, viaggi, abbigliamento, regali… | 30% delle entrate |
| Risparmio | ciò che resta delle entrate dopo le spese | 20% delle entrate |

Il risparmio non si registra: si calcola come *entrate − necessità − desideri*. Le percentuali si cambiano dalle impostazioni, in Preferenze: si sceglie uno dei tre modelli pronti (Equilibrio 50 / 30 / 20, Casa al primo posto 60 / 20 / 20, Metto da parte 50 / 20 / 30) oppure "Su misura", che regola Necessità e Desideri con i pulsanti meno e più, a passi di 5. Il Risparmio è quello che resta, quindi la somma fa sempre 100. La scelta vale subito, senza salvare.

Cosa fa l'app:

- **Registra i movimenti**: entrate e spese, con data, importo, categoria e una descrizione facoltativa. Si possono modificare ed eliminare; un'eliminazione sbagliata si annulla con "Annulla" nel messaggio che la conferma. Ogni categoria ha la sua icona, in un cerchio con il colore del bucket (due marroni diversi per Necessità e Desideri, verde per le entrate), che si vede nell'elenco dei movimenti, nella vista Categorie e nel menu per sceglierla.
- **Mostra quanto resta da spendere**: per Necessità e Desideri un numero grande dice quanto puoi ancora spendere nel mese ("non spesi" a mese chiuso), oppure, in rosso con un'icona di avviso, di quanto hai superato il budget. Sotto c'è una barra lunga quanto le entrate del mese, con una tacca sul budget: la parte oltre la tacca è a righe rosse. Se le entrate rimaste non coprono il budget, una nota lo spiega. Il Risparmio sta in un riquadro a parte, con l'importo e quanto manca all'obiettivo o quanto lo supera. Si cambia mese dalla barra in basso, a portata di pollice: le frecce e lo swipe orizzontale vanno indietro fino a qualsiasi mese passato e avanti fino al mese corrente, il calendario apre "Vai al mese" per scegliere un mese qualsiasi, anche futuro, e ogni mese con entrate ha una piccola barra con Necessità, Desideri e ciò che resta delle entrate, con un'icona di avviso se è andato oltre il budget, e il pulsante con il mese corrente (per esempio "Dic") riporta a oggi. Accanto alla barra il "+" aggiunge un movimento.
- **Divide il dettaglio in due tab, sotto il riepilogo**: "Movimenti", l'elenco dei movimenti giorno per giorno, in cui ogni riga mostra l'icona della categoria, la descrizione con sotto, in piccolo, il nome della categoria (o solo il nome, se la descrizione manca) e l'importo, e "Categorie", il totale speso e la classifica delle categorie, dalla più alta, con importo e percentuale sul totale: si vedono le prime cinque, le altre si aprono con un tocco.
- **Fa il backup**: esporta movimenti, percentuali e scelta dei suoni in un file JSON e li ripristina dallo stesso file. Il tema non è incluso.
- **Ha dati di esempio**: "Carica dati di esempio", nella pagina Backup, mette sei mesi di movimenti finti al posto di quelli attuali, dopo una conferma se ce ne sono. Percentuali, suoni e tema restano.
- **Riparte da zero**: dalla pagina Backup cancelli tutti i movimenti, salvando prima un backup oppure senza, sempre dopo una conferma. Percentuali, suoni e tema restano.
- **Ha un tema chiaro e uno scuro**: segue quello del telefono, oppure resta su quello scelto dalle impostazioni, in Aspetto.
- **Suona al tocco dei pulsanti di azione** (Aggiungi, Salva, Elimina), con suoni brevi inclusi nell'app. Si disattivano dalle impostazioni.

L'interfaccia è in italiano e rispetta le linee guida di accessibilità WCAG 2.2 livello AA.

## Provare l'app nel browser

La demo è su [kokufin.matteonaif.it](https://kokufin.matteonaif.it) e si aggiorna a ogni release. È la stessa app dell'APK, pensata per lo schermo del telefono.

Alla prima apertura è vuota: tocca "Carica dati di esempio" per vederla con sei mesi di movimenti finti.

I movimenti che inserisci restano nel tuo browser e nessun server li riceve. Il browser però può cancellarli, per esempio se svuoti i dati dei siti: per i tuoi conti veri usa l'app Android.

## Installare l'app

Kokufin non è sul Play Store: si installa a mano da un file APK.

1. Dal telefono apri l'[ultima release](https://github.com/matteo-naif/kokufin/releases/latest) e scarica `kokufin-<versione>-debug.apk`. Le release hanno l'APK dalla 0.8.0.
2. Apri il file e conferma l'installazione. Android avvisa che l'app non viene dal Play Store e può chiederti di consentire l'installazione da origini sconosciute: è normale per un APK installato a mano.
3. Per provare l'app senza inserire movimenti, apri le impostazioni, poi Backup, e tocca "Carica dati di esempio".

Per aggiornare l'app installa l'APK nuovo sopra quello vecchio: i dati restano. In alternativa puoi [generare l'APK](#generare-lapk) dal codice. Un APK generato su un altro computer ha una chiave di firma diversa, e Android non lo installa sopra quello delle release.

Per non perdere i dati quando cambi telefono, esporta un backup dalle impostazioni e ripristinalo sul nuovo.

## Sviluppo

### Tecnologie

- [Vite](https://vite.dev/), [React](https://react.dev/) e TypeScript per l'app.
- [Tailwind CSS](https://tailwindcss.com/) per lo stile.
- [Base UI](https://base-ui.com/) per il menu a tendina delle categorie, con le icone nelle voci, per il popover del campo Data e per i dialog.
- [React DayPicker](https://daypicker.dev/) per il calendario del campo Data.
- [Dexie](https://dexie.org/) per salvare i dati in IndexedDB, nel browser o nella WebView.
- [Capacitor](https://capacitorjs.com/) per impacchettare l'app web in un APK Android.
- [Vitest](https://vitest.dev/) e Testing Library per i test, [oxlint](https://oxc.rs/) per il lint.

### Avviare l'app nel browser

Serve [Node.js](https://nodejs.org/) 24 (dalla 24.15) con npm.

```sh
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale. L'app è pensata per il telefono: nel browser conviene usare la vista mobile degli strumenti per sviluppatori.

### Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Avvia il server di sviluppo |
| `npm test` | Esegue i test |
| `npm run test:screenshots` | Confronta gli screenshot del riepilogo del mese, di "Vai al mese" e di Aspetto, in chiaro e in scuro, in Chromium (prima volta: `npx playwright install chromium`) |
| `npm run lint` | Controlla il codice con oxlint |
| `npm run build` | Compila l'app web in `dist/` |
| `npm run preview` | Serve la build di `dist/` in locale |
| `npm run apk` | Genera l'APK Android in `apk/` |

### Generare l'APK

`npm run apk` compila l'app web, sincronizza il progetto Android e crea `apk/kokufin-<versione>-debug.apk`. La versione è quella di `package.json`.

Servono JDK 21 e Android SDK. Su macOS si installano con Homebrew:

```sh
brew install openjdk@21
brew install --cask android-commandlinetools
sdkmanager --licenses
sdkmanager "platforms;android-36" "build-tools;36.0.0" "platform-tools"
```

Poi imposta le variabili d'ambiente, per esempio in `~/.zshrc`:

```sh
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH=/opt/homebrew/opt/openjdk@21/bin:$PATH
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
```

In alternativa basta [Android Studio](https://developer.android.com/studio), che include JDK e SDK. In quel caso `JAVA_HOME` è `/Applications/Android Studio.app/Contents/jbr/Contents/Home` e `ANDROID_HOME` è `~/Library/Android/sdk`.

### Struttura del codice

```
src/
  features/      una cartella per ogni funzione dell'app
    month/         riepilogo del mese e spese per categoria
    transactions/  form per aggiungere e modificare i movimenti
    backup/        esportazione, ripristino e cancellazione dei movimenti
    settings/      impostazioni
  components/    componenti di interfaccia generici
  data/          database (Dexie): modelli, query e dati di esempio
  lib/           funzioni per importi, date, suoni, tema e tasto Indietro
  config/        categorie e bucket
public/sounds/   suoni dei pulsanti (Kenney, CC0)
.github/         pubblicazione della demo web, APK e note delle release
android/         progetto Android generato da Capacitor
openspec/        specifiche e decisioni di progetto
```

Le categorie sono definite in [src/config/categories.ts](src/config/categories.ts).

### Documentazione di progetto

Il progetto è descritto con [OpenSpec](https://github.com/Fission-AI/OpenSpec), in italiano:

- [openspec/changes/archive/2026-12-03-mvp/proposal.md](openspec/changes/archive/2026-12-03-mvp/proposal.md): perché esiste l'app, cosa fa e cosa resta fuori dalla prima versione.
- [openspec/design.md](openspec/design.md): scelte tecniche, modello dati, design system, regole per i grafici e per l'accessibilità, regole di sviluppo.
- [openspec/specs/](openspec/specs/): il comportamento atteso di ogni funzione, con scenari verificabili.
- [openspec/changes/archive/2026-12-03-mvp/tasks.md](openspec/changes/archive/2026-12-03-mvp/tasks.md): i lavori della prima versione, tutti completati.

Prima di modificare il codice leggi `design.md` e [CLAUDE.md](CLAUDE.md), che riassume le convenzioni: identificatori in inglese, testi per l'utente in italiano, import con l'alias `@/`, flusso di lavoro con git flow.
