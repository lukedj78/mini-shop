# Screen inventory

## A — Negozio

| ID | Screen | Route | Roles | Stories | States |
|---|---|---|---|---|---|
| A1 | Catalogo | `/` | visitor | US-1, US-11, US-12, US-15, US-16 | E |
| A2 | Carrello | `/cart` | visitor | US-1, US-2, US-13 | E, Er, S |
| A3 | Pagina non trovata | `*` | visitor | US-5 | — |
| A4 | Ricerca nel catalogo (1.1.0) | `/?q=` | visitor | US-6, US-12, US-15, US-16 | E |
| A5 | Assistente | `/` | visitor | US-8, US-9, US-14, US-15 | Er |
| A6 | Preferiti (1.2.0) | `/favourites` | visitor | US-10, US-15 | E |
| A7 | Pagina di un progetto, con le recensioni (1.3.0) | `/projects/[id]` | visitor, customer | US-11, US-15, US-17, US-18, US-19 | E, Er, S |

## B — Accesso

| ID | Screen | Route | Roles | Stories | States |
|---|---|---|---|---|---|
| B1 | Accesso | `/login` | visitor | US-3 | Er |
| B2 | Registrazione | `/register` | visitor | US-7 | Er |
| B3 | Crea una passkey | `/passkey` | customer | US-3 | Er |

## C — Cliente

| ID | Screen | Route | Roles | Stories | States |
|---|---|---|---|---|---|
| C1 | Pagamento | `/checkout` | customer | US-4 | Er |
| C2 | I miei ordini | `/orders` | customer | US-5 | E |
| C3 | Dettaglio dell'ordine | `/orders/[id]` | customer | US-4, US-5, US-11, US-13, US-15 | S |
| C4 | Ricevuta dell'ordine | `/orders/[id]/receipt` | customer | US-5 | — |
| C5 | I miei file | `/orders/files` | customer | US-25 | E |

Le schermate delle recensioni (A7, A1 e C3) sono in `docs/wireframes/png/`, non sulla lavagna: approvate da chi mantiene il progetto il 29 dicembre 2026. `A7-desktop` e `A7-phone` mostrano chi ha comprato, `A7-published` la recensione appena pubblicata, `A7-visitor` chi non è entrato.

Con l'ordinamento (US-12), approvate da chi mantiene il progetto il 29 dicembre 2026: `A1-sorted` mostra il catalogo per voto più alto, `A1-shop-order` la vetrina, `A4` la ricerca per prezzo più basso. Per la riga «Ordina per» valgono queste, e non `A1-desktop` e `A1-phone`, che sono di prima.

Per lo sprint 2 (US-13, US-14, US-15), del 30 dicembre 2026: `A7` è la pagina di un progetto e prende il posto di quella delle recensioni, con gli stessi quattro stati (chi ha comprato, `A7-published`, `A7-visitor`, `A7-empty` senza recensioni). `C3` ha «Ricompra», `A2-again` è il carrello dopo averlo premuto, con un progetto non più in vendita, e `A5-rated` è l'assistente che dice il voto. Nel catalogo non cambia l'aspetto: il disegno e il nome diventano collegamenti. Nella 1.2.0 la pagina delle recensioni resta quella delle versioni precedenti di questi file.

Con la 1.6.0, il 31 dicembre 2026: `<ID>-desktop` e `<ID>-phone` di ogni schermata sono la pagina pubblicata, accettata da chi mantiene il progetto come nuovo riferimento (`.workflow/board-checks.json`). `A6` e `C4` non avevano un disegno. Le immagini con un altro nome restano quelle approvate prima, e la lavagna mostra ancora i disegni di partenza.

Per lo sprint 6 (US-25), approvate da chi mantiene il progetto il 1 gennaio 2027: `C5` è la pagina «I miei file», con un progetto comprato in due ordini; `C5-empty` è la stessa pagina senza acquisti. `C2-files` sono «I miei ordini» con il collegamento a «I miei file»: il resto di `C2` non cambia.
