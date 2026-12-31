# Design

## Context

`Settings.idealPct` ha tre interi con somma 100. `PreferencesScreen` usa react-hook-form con tre campi di testo e un errore `root` per la somma.

Riferimenti visivi: `openspec/mockups/0.8.0/5-testo-200-e-preferenze.png` e `6-preferenze-e-backup.png`.

## Goals / Non-Goals

**Goals:** nessuno stato non valido possibile; scelta con un tocco.

**Non-Goals:** percentuali diverse per mese; modelli creati dall'utente; passi più fini di 5.

## Decisions

**Radio nativi.** I quattro riquadri sono `label` con un `input type="radio"` nascosto alla vista, come il segmented button del form: frecce della tastiera e stato sono gratis. Il prototipo usa pulsanti con `aria-pressed`, ma la scelta è una sola tra quattro.

**Il modello non si salva.** All'apertura si confrontano le percentuali con i tre modelli; se nessuno corrisponde è "Su misura". Così il modello dati e i backup non cambiano. Conseguenza: chi arriva a 50 / 30 / 20 con "Su misura" e salva ritrova "Equilibrio".

**Passaggio a "Su misura".** Parte dalle percentuali del modello scelto prima, non da zero.

**Regolatori.** Ogni tocco porta al multiplo di 5 più vicino in quella direzione: 33 diventa 35 o 30. Necessità e Desideri non superano ciò che resta al Risparmio, che si ferma a 0. A 0 e al massimo il pulsante diventa `aria-disabled`, così il focus non si perde. Il valore è in una regione `aria-live="polite"`; quella del Risparmio no, altrimenti TalkBack leggerebbe due numeri a ogni tocco.

**Nome dei riquadri.** "50 / 30 / 20" è `aria-hidden`; lo screen reader legge "Necessità 50%, Desideri 30%, Risparmio 20%".

**Barra dei modelli.** Come i mini-grafici di "Vai al mese": stessi colori, 2 px tra i tratti, 14 px di altezza. Le due barre nascono in feature diverse, quindi il componente comune va in `src/components/`.

**react-hook-form** resta per percentuali e suoni, con "Salva" come oggi.

## Risks / Trade-offs

- [Chi vuole 47 / 33 / 20 non può inserirlo] → passi di 5 scelti nel prototipo; le percentuali già salvate non si arrotondano finché non si tocca il loro regolatore.
