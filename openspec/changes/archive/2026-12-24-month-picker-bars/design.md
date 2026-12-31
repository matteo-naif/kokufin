# Design

## Context

`MonthPickerDialog` riceve solo il mese mostrato. I calcoli di `budget.ts` (`budget-left`) danno già stato dei bucket e del Risparmio.

Riferimenti visivi: `openspec/mockups/0.8.0/1-mese.png` e, per il tema scuro, `8-scuro-mese.png`.

## Goals / Non-Goals

**Goals:** confrontare i mesi di un anno senza aprirli.

**Non-Goals:** statistiche sull'anno, importi nelle celle, percentuali diverse per i mesi passati.

## Decisions

**Una barra sola e non tre.** In una cella larga circa 100 px tre barre sono illeggibili; una barra impilata dice subito quanto resta.

**Calcolo, in `miniBar.ts`.** Con le frazioni delle entrate `n` e `d`, e `cut` = quota Necessità + quota Desideri:

- `essentials = min(n, cut)`
- `pleasure = min(n + d, cut) − essentials`
- `over = min(n + d, 1) − cut`, mai sotto zero

La barra rossa quindi dice "hai intaccato il risparmio", non "Desideri ha sforato": lo sforamento di un singolo bucket lo dice l'icona.

**Percentuali.** Si usano quelle attuali per tutti i mesi, come già fa il riepilogo.

**Separazione tra i tratti.** 2 px del colore di fondo: Necessità e Desideri affiancati hanno un contrasto di 2,8:1, sotto il 3:1 di WCAG 1.4.11; con lo stacco ogni tratto confina con il fondo.

**Legenda.** "Nella barra, da sinistra a destra: Necessità, Desideri, Risparmio". L'ordine scritto evita di affidarsi al solo colore (WCAG 1.4.1). È un'eccezione alla regola 3 dei grafici: non c'è spazio per le etichette nelle celle.

**Dati.** Nuova query `transactionsInYear(year)` in `db.ts`, con `startsWith`. Si legge all'apertura e al cambio di anno. Finché i dati non arrivano le celle mostrano solo il nome, con l'altezza finale, così la griglia non salta.

**Nome della cella.** "Agosto 2026: Necessità, 160,00 € non spesi; Desideri, 223,00 € oltre il budget; Risparmio, mancano 63,00 €". Usa le stesse parole del riepilogo.

**Misure.** Celle alte almeno 64 px, `rounded-field`; cella scelta con bordo primario di 2 px interni e sfondo `--color-dialog-selected`. Con il carattere oltre circa il 150% le colonne diventano due.

## Risks / Trade-offs

- [Nomi lunghi per TalkBack] → il mese viene per primo: chi cerca un mese passa oltre senza ascoltare il resto.
- [Tratti di pochi pixel] → la barra è un colpo d'occhio, i valori sono nel mese.
