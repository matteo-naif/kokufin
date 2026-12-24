# Design

## Context

Tutti i colori passano da token in `@theme`. Le impostazioni stanno in Dexie, che si legge in modo asincrono: aspettarle farebbe lampeggiare il bianco all'avvio. `restoreBackup` e il salvataggio delle Preferenze riscrivono tutto il record `settings`.

Riferimenti visivi: `openspec/mockups/0.8.0/7-conferme-e-aspetto.png` e da `8-scuro-mese.png` a `10-scuro-dialog-e-testo-200.png`.

## Goals / Non-Goals

**Goals:** ogni schermata leggibile al buio, nessun lampo bianco all'avvio.

**Non-Goals:** colori dinamici di Android, orari automatici, più di due temi.

## Decisions

**Scelta in `localStorage`, chiave `kokufin-theme`** (`system` | `light` | `dark`). Si legge in modo sincrono prima del primo disegno e resta fuori da `settings`: niente modifiche al backup, al ripristino e al salvataggio delle Preferenze. Se manca vale `system`.

**Applicazione.** Uno script breve in `index.html`, prima del CSS, mette `data-theme="dark"` su `<html>`. `src/lib/theme.ts` legge e salva la scelta, aggiorna l'attributo e ascolta `prefers-color-scheme` quando vale `system`. I valori scuri stanno in un blocco `:root[data-theme='dark']` di `index.css`, con `color-scheme: dark`. I componenti non cambiano: niente varianti `dark:`.

**Valori.**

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
| `scrim` | `rgb(0 0 0 / 60%)` |

Al buio le superfici rialzate si distinguono con un fondo più chiaro, non con l'ombra. Contrasti già misurati: testo principale 15,5:1 sullo sfondo, testo secondario 5,5:1 sulla cella scelta, bordo 3,3:1 e Desideri 3,1:1 sullo stesso fondo. `dialog-selected` non va schiarito oltre `#3D3329`: i due valori scenderebbero sotto 3:1. `warning` e `info` non sono nel prototipo: contrasti calcolati 10,4:1 e 7,9:1, da vedere a schermo.

**Dentro dialog e menu** i campi con fondo `bg` prendono `dialog`, altrimenti il menu delle categorie si confonde con la pagina.

**Barre di sistema.** `SystemBars.setStyle` di `@capacitor/core`: icone chiare con il tema scuro e viceversa, a ogni cambio.

**Splash.** `values-night/styles.xml` con fondo `#1A1613`. Segue il tema del telefono e non la scelta nell'app: Android lo disegna prima che l'app parta. Con telefono chiaro e app scura si vede quindi un istante di bianco.

**Pagina "Aspetto".** Tre `input type="radio"` nativi, senza "Salva": l'effetto si vede subito. Indirizzo `#/settings/appearance`.

## Risks / Trade-offs

- [`prefers-color-scheme` nella WebView dipende dal tema dell'activity] → `AppTheme.NoActionBar` è già `DayNight`; si prova sul telefono come primo task Android.
- [Colori scritti a mano sfuggiti ai token] → `grep` nei task e screenshot in scuro.
- [Lo script in linea duplica la regola di `theme.ts`] → tre righe, con un test che confronta i due esiti.
