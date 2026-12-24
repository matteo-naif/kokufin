# Design

## Context

`MonthScreen` tiene i controlli del mese in un `nav` nell'intestazione. `AddFab` si allarga e si stringe con lo scroll. `Tabs` è sticky a `top-0`. `index.css` riserva `3.5rem` in alto e `5rem` in basso allo scroll verso l'elemento a fuoco.

Riferimenti visivi: `openspec/mockups/0.8.0/1-mese.png` e `4-importi-e-320px.png`. Misure da https://m3.material.io/components/toolbars/specs.

## Goals / Non-Goals

**Goals:** cambio di mese e nuovo movimento a portata di pollice; audit WCAG rispettato.

**Non-Goals:** mini-grafici in "Vai al mese" (`month-picker-bars`); messaggio con "Annulla" (`undo-delete`).

## Decisions

**Misure.** Barra alta 64 px, a pillola, padding 8 px, spazio tra i pulsanti 4 px, margine 16 px dai bordi più l'area sicura in basso, sfondo `--color-toolbar`, ombra di livello 2. Pulsanti 48 × 48 px, icone 24 px. "+" 56 × 56 px, `rounded-fab`, primario. Misure in px e non in `rem`: con il carattere al 200% la barra non deve coprire metà schermo. Il testo "Dic" resta in `rem`.

**Pulsante del mese corrente.** Tonale: sfondo `--color-tone`, testo primario. Mostra i primi tre caratteri del mese. Nome accessibile "Dic, torna a dicembre 2026": comincia con il testo visibile (WCAG 2.5.3).

**Freccia "successivo" al mese corrente.** Usa `aria-disabled="true"` e non `disabled`: un pulsante che si disabilita mentre ha il focus lo perde. Il tocco non fa nulla. Il colore è il testo al 38%, come gli altri controlli disattivati.

**Swipe.** Verso il mese successivo si comporta come la freccia: dal mese corrente il contenuto torna al suo posto. Se il mese mostrato è futuro, frecce e swipe tornano indietro e quelli in avanti restano fermi.

**Nomi delle frecce.** Restano quelli di oggi, "Vai a novembre 2026", più precisi del "Mese precedente" del prototipo.

**Nome del mese fisso.** Una riga di `2.25rem` compare dopo 48 px di scroll, con `aria-hidden`: il titolo `h1` è già letto. Le tab diventano sticky a `top: 2.25rem`. Per non creare un salto, la riga è `fixed` e non occupa spazio.

**Fasce fisse.** `scroll-padding-top: 5.5rem` (2,25 della riga, 3 delle tab, il resto per il contorno del focus) e `scroll-padding-bottom: calc(6rem + env(safe-area-inset-bottom))`. Il fondo della pagina ha la stessa misura.

**Focus.** Dopo "Dic" il focus va alla freccia "precedente", che c'è sempre. Alla chiusura di "Vai al mese" torna al pulsante del calendario.

**Annuncio.** `aria-live="polite"` passa sul testo dell'`h1`.

**Ordine nel DOM.** Titolo, ingranaggio, riepilogo, tab, elenco, barra del mese, "+". Segue l'ordine visivo.

**Toast.** Sulla schermata del mese stanno sopra la barra, a 88 px dal basso più l'area sicura; nelle altre viste a 16 px.

## Risks / Trade-offs

- [Chi usa TalkBack trova il cambio di mese dopo l'elenco] → la barra è un `nav` con nome "Mese", raggiungibile con la navigazione per punti di riferimento; lo swipe a due dita di TalkBack resta un'alternativa da provare.
- [Un movimento con data futura non si raggiunge con le frecce] → si apre da "Vai al mese".
- [Barra e "+" coprono la penultima riga] → l'elenco scorre fino a lasciarla libera.
