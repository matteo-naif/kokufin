# Design

## Context

`barRows` (`bars.ts`) calcola già importi, obiettivi e stati; `MonthBars` li disegna. La regola di "quanto resta" non cambia: il minore tra budget − speso ed entrate − tutte le spese, mai sotto zero.

Il change `budget-bars` aveva deciso "Niente tacca". Quella scelta era legata al riquadro, che ora sparisce: con una barra lunga quanto le entrate serve un segno per il budget.

Riferimenti visivi: `openspec/mockups/0.8.0/1-mese.png`, `2-categorie-e-inizio-mese.png`, `3-casi-limite.png`, `4-importi-e-320px.png`, `5-testo-200-e-preferenze.png`.

## Goals / Non-Goals

**Goals:** rispondere con un numero a "quanto posso ancora spendere"; tenere una sola scala per le due barre.

**Non-Goals:** nessuna stima dei giorni rimasti o della spesa media; nessun tratto colorato tra tacca e fine barra (provato e scartato dall'utente: confonde).

## Decisions

**Scala.** 100% della larghezza = entrate del mese, uguale per le due barre. Scartata la scala sul budget: due barre vicine con scale diverse non si possono confrontare.

**Calcoli in `budget.ts`, funzioni pure.** `budgetRows` restituisce per Necessità e Desideri: speso, budget, stato e tre frazioni delle entrate, da 0 a 1.

```ts
type SpendingStatus =
  | { kind: 'left'; cents: number; roomCents: number } // roomCents = budget − speso
  | { kind: 'over'; cents: number }
interface SpendingRow { spentCents: number; budgetCents: number; status: SpendingStatus; solid: number; striped: number; tick: number }
```

`solid` è la parte piena, fino alla tacca; `striped` la parte oltre la tacca. La somma si ferma a 1. Quando `cents < roomCents` compare la nota. `SavingsStatus` resta com'è.

**Testi.**

| Caso | Numero | Accanto | Sotto la barra |
| --- | --- | --- | --- |
| Entro il budget, mese aperto o futuro | resto | da spendere | Spesi X su Y |
| Entro il budget, mese chiuso | resto | non spesi | Spesi X su Y |
| Oltre il budget | eccesso, rosso | oltre il budget | Spesi X su Y |
| Budget allo 0% | speso, rosso se maggiore di zero | spesi / oltre il budget | Budget allo 0%: ogni spesa lo supera. (senza barra) |
| Senza entrate | speso | spesi | niente barra |

Note: "Hai ancora X di budget, ma solo Y di entrate. Se li spendi, non risparmi nulla." e, se il resto è zero, "Hai ancora X di budget, ma le entrate sono finite."

**Misure.** Nome del bucket in Space Mono 700, `1rem`; numero in Work Sans 600, `1.75rem`, su una riga; barra alta 20 px a pillola con bordo `--color-border`; tacca larga 3 px nel colore del testo, 4 px oltre la barra sopra e sotto, con 1 px di alone nel colore di fondo. Numero e didascalia sono allineati a destra. Se nome e numero non stanno su una riga, il numero va a capo a destra.

**Colori.** Necessità `--color-primary`, Desideri `--color-chart-soft`, righe `--color-bar-negative` e `--color-bar-stripe`. I token `--color-bar-box` e `--color-bar-fill` escono.

**Accessibilità.** Resta lo schema di oggi: parte visibile con `aria-hidden` e una frase `sr-only` per riga, così TalkBack fa una sosta per bucket. Il riquadro del Risparmio è testo normale.

## Risks / Trade-offs

- [A inizio mese il Risparmio dice "+X sull'obiettivo"] → rischio già accettato in `budget-bars`.
- [La tacca coincide con la fine del riempimento] → l'alone la tiene visibile; caso coperto da uno screenshot.
