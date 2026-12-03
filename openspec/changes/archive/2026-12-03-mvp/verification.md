## Verifica dell'MVP

Esito dei controlli del gruppo 5 di `tasks.md`. Ogni scenario delle spec è collegato a un test automatico o a un controllo manuale descritto (regola di sviluppo 4 di `design.md`).

Legenda: **T** test automatico (`npm test`), **M** controllo manuale, **T+M** test più conferma manuale sul telefono.

## Scenari delle spec

### accessibility

| Scenario | Verifica |
|---|---|
| Nuova schermata | M: i controlli di questo documento si ripetono quando cambia una schermata |
| Contrasto del testo | M: tabella "Contrasti" sotto |
| Contrasto dei componenti | M: tabella "Contrasti" sotto |
| Informazione non affidata al colore | T: `MonthScreen.test.tsx`, "Essenziali oltre l'ideale" |
| Grafico per chi non lo vede | T: `CategoryBreakdown.test.tsx`, "etichette dirette" |
| Testo ingrandito | M: sezione "Carattere al 200% e 320 px" |
| Tastiera e ordine del focus | T: `MonthScreen.test.tsx`, "con il Tab il focus segue l'ordine visivo"; `Tabs.test.tsx`. M: focus visibile e non coperto |
| Bersagli di tocco | M: classi `min-h-11`, `size-11` e `h-14 min-w-14` su ogni controllo; conferma al tocco sul telefono |
| Nomi dei controlli | T: test axe di ogni schermata (regole `button-name`, `link-name`) e test per nome dei pulsanti |
| Conferma di eliminazione | T: `TransactionForm.test.tsx`, "elimina dopo la conferma"; `BackupScreen.test.tsx`, "Annulla nella conferma" |
| Etichette dei campi | T: test axe (regola `label`) e `getByLabelText` nei test dei form |
| Errore di validazione | T: `TransactionForm.test.tsx`, "blocca il salvataggio con importo"; `PreferencesScreen.test.tsx`, "con somma diversa da 100" |
| Lingua | M: `index.html` dichiara `<html lang="it">` (i test montano i componenti, non `index.html`) |
| Barre dei bucket | T: `MonthScreen.test.tsx`, test dei bucket (importi e righe in testo, barra `aria-hidden`) |
| Struttura della pagina | T: test "ha un solo h1" di ogni schermata e test axe (regola `heading-order`) |

### backup

| Scenario | Verifica |
|---|---|
| Esportazione | T: `BackupScreen.test.tsx`, test di Esporta nel browser |
| Esportazione nell'app Android | T+M: `BackupScreen.test.tsx`, "nell'app Android…"; sul telefono salvare in Download e ritrovare il file |
| Ripristino | T: `BackupScreen.test.tsx`, "con un backup valido"; `App.test.tsx` per il ritorno al mese |
| File non valido | T: `BackupScreen.test.tsx`, "con un file non valido" |

### category-breakdown

Tutti **T** in `CategoryBreakdown.test.tsx`: un test per scenario, nello stesso ordine della spec.

### monthly-overview

| Scenario | Verifica |
|---|---|
| Mese di default, Cambio mese, Ritorno al mese corrente | T: `MonthScreen.test.tsx` |
| Swipe per cambiare mese | T+M: `MonthScreen.test.tsx`, "swipe a sinistra…"; sul telefono il contenuto segue il dito ed entra dal lato opposto |
| Swipe interrotto | T: "uno swipe sotto un quarto…", "lo scroll verticale…" |
| Swipe con riduzione delle animazioni | T+M: test con `matchMedia`; sul telefono con "Rimuovi animazioni" attivo |
| Swipe solo con il dito | T: "lo scroll verticale e il trascinamento del mouse…" |
| Bucket entro l'ideale, al limite, oltre l'ideale | T: `MonthScreen.test.tsx` |
| Risparmio calcolato, Entrate del mese, Residuo limitato, Entrate finite, Risparmio negativo | T: `MonthScreen.test.tsx`, `summary.test.ts` |
| Scala delle barre sulle entrate, Spese oltre le entrate | T: `MonthScreen.test.tsx` |
| Mese senza entrate | T: due test "senza entrate…" |
| Cambio tab, Tab da tastiera | T: `MonthScreen.test.tsx`, `Tabs.test.tsx` |
| Tab fisse in alto | M: con un elenco lungo la riga delle tab resta in cima |
| Ordine dell'elenco, Movimenti dello stesso giorno, Entrate e uscite | T: `MonthScreen.test.tsx` |
| Nota lunga | M: controllo a 320 px con una nota lunga senza spazi (sezione sotto) |

### navigation

| Scenario | Verifica |
|---|---|
| Apertura di una vista, Movimento inesistente, Indirizzo sconosciuto | T: `App.test.tsx` |
| Indietro da una vista secondaria, da una sezione delle impostazioni | T+M: `App.test.tsx`; sul telefono con il tasto Indietro di Android |
| Indietro dal mese | M: sul telefono, dalla schermata del mese il tasto Indietro chiude l'app |
| Ritorno dopo Salva, Elimina o ripristino | T: `App.test.tsx` |
| FAB esteso all'apertura, Scroll verso il basso, Scroll verso l'alto | T: `MonthScreen.test.tsx`, "il FAB si stringe…" |
| Ultimo movimento visibile | M: scorrendo fino in fondo l'importo dell'ultimo movimento non è sotto il FAB |
| Solo nella schermata del mese | T: il FAB è dentro `MonthScreen`; `App.test.tsx` apre le viste secondarie |
| FAB accessibile | T+M: nome e icona nei test; 56 px da `h-14 min-w-14`; senza animazione da `motion-reduce:transition-none` |
| Tocco della freccia, Vista aperta dall'indirizzo, Freccia accessibile | T: `App.test.tsx`, test "la freccia Indietro…" delle schermate |

### settings

Tutti **T**: `SettingsScreen.test.tsx` e `PreferencesScreen.test.tsx`. L'annuncio del toast dipende dalla regione `aria-live` di sonner: conferma con TalkBack.

### sounds

| Scenario | Verifica |
|---|---|
| Tocco di un pulsante di azione, Salvataggio bloccato, Suoni disattivati | T: `TransactionForm.test.tsx` (suoni), `MonthScreen.test.tsx` ("+") |
| Senza connessione | M: in modalità aereo i suoni partono (i file sono in `public/sounds/`) |
| Disattivazione | T: `PreferencesScreen.test.tsx`, "salva percentuali e suoni disattivati" |
| Interruttore accessibile | T+M: `role="switch"` nei test; stato letto da TalkBack |

### transactions

Tutti **T** in `TransactionForm.test.tsx`. L'annuncio dei toast si conferma con TalkBack.

## Lint e axe

- `npm run lint`: nessuna violazione, con il plugin `jsx-a11y` attivo.
- Scansione axe (`src/lib/axe.ts`, regole WCAG 2.2 A e AA più best practice) in ogni schermata e nei suoi stati: errori di validazione, conferme, tipo Entrata, tab Categorie, mese senza dati. Nessuna violazione.
- Il contrasto è escluso da axe perché jsdom non calcola gli stili: si misura a parte.
- Correzione emersa: i titoli del giorno nell'elenco movimenti erano `h3` subito dopo l'`h1` (salto di livello). Ora sono `h2`.

## Contrasti

Rapporti calcolati con la formula WCAG sui colori di `src/index.css` usati nelle classi.

| Uso | Colori | Rapporto | Minimo |
|---|---|---|---|
| Testo principale su sfondo | `#1F1A16` su `#FFFFFF` | 17,25:1 | 4,5 |
| Testo secondario su sfondo | `#5A5148` su `#FFFFFF` | 7,76:1 | 4,5 |
| Testo bianco su primario | `#FFFFFF` su `#5C3A21` | 10,09:1 | 4,5 |
| Importo entrata | `#166534` su `#FFFFFF` | 7,13:1 | 4,5 |
| Toast successo, errore, avviso, informazione | tinta 800 su tinta 50 | 6,81–8,01:1 | 4,5 |
| Bordo di campi, pulsanti e switch | `#857768` su `#FFFFFF` | 4,34:1 | 3 |
| Bordo del cerchio dello switch spento | `#857768` su `#E6DFD6` | 3,29:1 | 3 |
| Focus, tab scelta, segmento scelto | `#5C3A21` su `#FFFFFF` | 10,09:1 | 3 |
| Barra bucket: riempimento su fondo | `#5C3A21` su `#E6DFD6` | 7,63:1 | 3 |
| Tacca dell'ideale su sfondo e su fondo barra | `#1F1A16` su `#FFFFFF` / `#E6DFD6` | 17,25 / 13,05:1 | 3 |
| Grafico: barra scura, barra chiara | `#5C3A21`, `#B07C52` su `#FFFFFF` | 10,09 / 3,59:1 | 3 |

Due coppie sono sotto 3:1, ma la loro informazione è già data in un altro modo:

- Tacca su riempimento, 1,71:1. La tacca sporge sopra e sotto la barra, dove è a 17,25:1 su bianco, quindi resta riconoscibile.
- Fondo della barra su bianco, 1,32:1. Il fondo non porta informazione: la lunghezza si legge dal riempimento (7,63:1 sul fondo), e gli importi sono scritti in testo.

Confermati a campione con uno strumento esterno.

## Tastiera

- Ordine del focus della schermata del mese coperto da un test.
- Focus visibile: `:focus-visible` con contorno primario di 2 px (10,09:1). I segmenti del tipo lo mostrano sull'etichetta con `has-focus-visible`. Nei tab il contorno è interno (`-outline-offset-2`), perché la tablist scorre in orizzontale e taglierebbe un contorno esterno.
- Focus non coperto (WCAG 2.4.11): `scroll-padding` su `html` tiene l'elemento a fuoco fuori dalla fascia delle tab fisse in alto e del FAB in basso.
- Da confermare a mano: tutta l'app con Tab, frecce, Invio, Spazio ed Esc.

## Carattere al 200% e 320 px

Controllo con Chrome headless: viewport 320 px, carattere radice al 200% (i testi sono in `rem`), dati di prova con importi lunghi e una nota lunga senza spazi. Per ogni schermata si cercano scorrimento orizzontale, elementi fuori schermo e testo tagliato.

Correzioni emerse:

- Intestazione del mese: titolo e ingranaggio ora vanno a capo, prima l'ingranaggio usciva dallo schermo.
- Frecce del mese: con "Mese corrente" visibile si stringevano sotto i 44 px. Ora "Mese corrente" va a capo.
- Tab "Movimenti" e "Categorie": non stavano in una riga. Ora la riga scorre in orizzontale (scrollable tab di Material 3).

Dopo le correzioni nessuna schermata ha perdite di contenuto. Resta da provare sul telefono con il carattere di sistema al massimo, perché la scala del testo della WebView può differire da quella simulata.

## Controlli manuali sul telefono

| Controllo | Esito |
|---|---|
| 5.2 Tastiera numerica sul campo importo | Confermato |
| 5.4 Contrasti con uno strumento | Confermato |
| 5.5 Navigazione da tastiera | Il contorno del focus dei tab era tagliato dall'overflow della tablist: corretto e confermato |
| 5.6 TalkBack | Toast annunciati. Correzioni sotto, confermate |
| 5.7 Carattere di sistema al massimo | Confermato: si capisce che la riga delle tab scorre |

Correzioni dopo la prova con TalkBack:

- Nomi dei pulsanti con un verbo che dice cosa fanno: le frecce del mese si chiamano "Vai a ottobre 2026" (con il mese di arrivo), l'ingranaggio "Apri le impostazioni", la freccia delle viste secondarie "Torna indietro", il pulsante "Mese corrente" è letto "Torna al mese corrente". Gli altri pulsanti avevano già un verbo (Aggiungi movimento, Salva, Elimina, Esporta, Importa, Annulla, Ripristina). Tab, segmenti, switch e voci delle impostazioni restano sostantivi, perché TalkBack ne annuncia il ruolo.
- Categoria del movimento: da chip a select nativo. Con i chip TalkBack passava da ogni categoria prima di arrivare a data, nota e Salva.

Gli scenari segnati **M** e **T+M** sopra sono stati provati sul telefono e confermati.
