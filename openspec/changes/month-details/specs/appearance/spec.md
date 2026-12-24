# Spec Delta

## ADDED Requirements

### Requirement: Colore dei bucket
Il sistema SHALL usare lo stesso colore per lo stesso bucket ovunque: marrone scuro per Necessità, marrone chiaro per Desideri, verde per le entrate. Il colore non è mai l'unico modo per riconoscere il bucket.

#### Scenario: Icona della categoria
- **WHEN** viene mostrata l'icona di una categoria nell'elenco, in Categorie o nel form
- **THEN** sta in un cerchio con il colore del suo bucket, e l'icona ha un contrasto di almeno 3:1 con il cerchio

#### Scenario: Bucket senza colore
- **WHEN** l'utente non distingue i due marroni
- **THEN** il bucket è scritto nella vista Categorie e nei gruppi del menu del form
