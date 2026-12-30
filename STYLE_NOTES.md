# Note di stile

La fonte è [.workflow/DESIGN.md](.workflow/DESIGN.md). Qui c'è come le sue regole sono entrate nel codice.

## Già nel tema

- I token stanno in `app/globals.css`, nel blocco `[data-theme="mini-shop"]`.
- `data-surface="plate"` fa una tavola scura: dentro cambiano i token, quindi i componenti seguono da soli.
- `caption-label` è la didascalia: Barlow Condensed, maiuscolo, spaziatura 0.08em.
- Le distanze hanno un nome: `hair` 5, `tight` 8, `snug` 11, `item` 15, `row` 19, `panel` 30, `part` 45, `section` 60, `page` 90 px.
- I pulsanti sono `variant="outline"`. Le azioni secondarie sono `variant="link-ink"`.
- Gli oggetti si disegnano con `node scripts/art.mjs`, che scrive i file in `public/art/`.

## Da ricordare a mano

- Una misura di testo si scrive in rem, mai in px, anche dentro `clamp()`: così segue il carattere scelto nel browser.
- Il brace (`ember`) è solo l'ultimo strato di un oggetto o il punto che segnala uno stato.
- Titoli grandi con `font-light`, mai in grassetto.
- Importi e quantità con `tabular-nums`.
- Solo modalità chiara: DESIGN.md non prevede quella scura.
- Non chiamare una distanza `block`: Tailwind leggerebbe `inline-block` come una larghezza.
