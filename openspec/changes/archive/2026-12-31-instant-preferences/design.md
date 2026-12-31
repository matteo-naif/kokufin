# Design

## Context

`PreferencesScreen` carica le impostazioni e le passa a un form react-hook-form, che scrive il record `settings` solo con "Salva" e poi chiama `onSaved` (`toMonth` in `App.tsx`). `MonthScreen` rilegge le impostazioni quando si monta. `AppearanceScreen` applica già la scelta al tocco. Motivazione: vedi `proposal.md`.

## Goals / Non-Goals

**Goals:** un solo modo di salvare in tutte le impostazioni; nessuna scelta persa uscendo dalla pagina.

**Non-Goals:** "Annulla" per le preferenze; memoria dei valori "Su misura" dopo la chiusura della pagina; cambi al form del movimento, che mantiene "Salva".

## Decisions

**Tutto al tocco, non una gestione mista.** L'alternativa era applicare subito i suoni e lasciare "Salva" per le percentuali: due comportamenti nella stessa pagina. Le percentuali non modificano i movimenti, cambiano solo gli obiettivi calcolati, quindi una scelta sbagliata si corregge con un altro tocco.

**Stato locale al posto di react-hook-form.** Senza invio e senza validazione il form non serve. La pagina tiene le impostazioni in uno stato React e a ogni scelta aggiorna lo stato e scrive il record intero con `db.settings.put`. L'interfaccia non aspetta la scrittura. IndexedDB esegue nell'ordine le scritture sulla stessa tabella e mette in coda le letture successive: più tocchi ravvicinati lasciano salvato l'ultimo valore, e il mese aperto subito dopo lo legge. Il valore da scrivere non va calcolato da uno stato vecchio: due tocchi rapidi su "Aumenta" valgono due passi.

**Memoria di "Su misura".** I valori su misura sono quelli salvati all'apertura, se non corrispondono a un modello, oppure gli ultimi impostati con i regolatori. Stanno in uno stato della pagina. Scegliendo "Su misura":

- se ci sono valori su misura, tornano quelli;
- altrimenti si parte dal modello scelto prima, come oggi.

Aprire "Su misura" senza toccare i regolatori non crea valori da ricordare. Salvarli nel database è stato scartato: cambierebbe modello dati e backup per un caso raro.

**Nessun toast.** La conferma è lo stato del controllo, che TalkBack legge già (radio scelto, interruttore acceso, valore del regolatore). Un toast a ogni passo coprirebbe la pagina e aggiungerebbe un annuncio.

**`onSaved` sparisce.** `PreferencesScreen` riceve solo `onBack`, come `AppearanceScreen`.

## Risks / Trade-offs

- [Un tocco per errore cambia gli obiettivi di tutti i mesi] → i movimenti non cambiano e basta scegliere di nuovo il modello di prima; le percentuali su misura restano finché la pagina è aperta.
- [Chi esce dopo aver scelto un modello perde i valori su misura] → accettato: sono due numeri, da reimpostare con i regolatori.
- [Con le frecce della tastiera ogni modello attraversato viene salvato] → resta salvato l'ultimo, che è quello mostrato come scelto.
- [Se la scrittura fallisce la pagina mostra una scelta non salvata] → stesso limite di oggi, senza gestione dedicata: il database è locale.
- [Le schermate in `openspec/mockups/0.8.0/` mostrano ancora "Salva"] → valgono le spec, come già scritto nella roadmap; `openspec/design.md` lo segnala.
