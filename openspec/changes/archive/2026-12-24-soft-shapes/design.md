# Design

## Context

I raggi usano la classe `rounded` di Tailwind (0,25rem) in tutti i componenti. `design.md` spiega il raggio unico con il rischio dei "pilloloni": un elemento a tutta larghezza che diventa una pillola. Nel prototipo il rischio non c'è, perché a pillola sono solo i pulsanti, larghi quanto il testo, e il segmented button.

## Goals / Non-Goals

**Goals:** raggi e colori decisi in un punto solo, con nomi che dicono il ruolo.

**Non-Goals:** valori scuri (`dark-theme`); nuovi layout; riscrittura delle barre del mese, che cambia in `budget-left`.

## Decisions

**Raggi nel `@theme`.** `--radius-field: 0.75rem` (campi, menu, riquadri, celle, toast, errori), `--radius-dialog: 1.75rem`, `--radius-fab: 1rem`. Per i pulsanti si usa `rounded-full`, già in Tailwind. In alternativa si potevano ridefinire `rounded` e basta: scartato, perché un nome senza ruolo farebbe scegliere il raggio a occhio.

**Token di colore nuovi, valore chiaro:**

| Token | Valore | Uso |
| --- | --- | --- |
| `--color-on-fill` | `#FFFFFF` | testo e icone su primario, Desideri, successo ed errore pieni; sostituisce `text-white` |
| `--color-text-tertiary` | `#7A6D5F` | nome della categoria sotto la descrizione (5,0:1 su bianco) |
| `--color-toolbar` | `#F7F3EE` | barra del mese |
| `--color-tone` | `#E6DFD6` | pulsante tonale della barra |
| `--color-dialog` | `#FFFFFF` | fondo di dialog e menu |
| `--color-dialog-selected` | `#F7F3EE` | voce o cella scelta dentro un dialog o un menu |
| `--color-scrim` | `rgb(31 26 22 / 50%)` | velo dietro i dialog |

`#7A6D5F` non va schiarito: sotto 4,5:1 non supera WCAG 1.4.3.

**Bordo e raggio del campo.** Il bordo resta `#857768`; cambia solo il raggio.

## Risks / Trade-offs

- [Un `rounded` dimenticato resta squadrato] → un `grep` nei task elenca gli usi rimasti.
- [Il contorno del focus segue il raggio] → si controlla a vista su pulsanti, campi e tab.
