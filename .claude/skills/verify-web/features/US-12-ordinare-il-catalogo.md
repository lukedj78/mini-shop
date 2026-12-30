# US-12 — Come visitatore, voglio ordinare il catalogo per prezzo o per voto, così trovo prima il progetto che fa per me.

Above the projects, in the catalogue and in the search, four links choose the order: the shop's own, the lowest price, the highest price, the highest vote. The choice is in the address.

## Sub-features

- `us-12-price` the lowest and the highest price
- `us-12-rating` the vote written on the card, then the number of reviews, then the shop's order; no reviews last
- `us-12-search` the order stays with a new search, a reload and the other language

## How to get to it (user POV)

- A1 Catalogo — `Ordina per` on `/`, or `/?sort=price-low|price-high|rating` (visitor)
- A4 Ricerca nel catalogo — the same, on `/?q=…`

## Driving it with `drive.mjs`

Preconditions:

- a new shop: nobody has reviewed anything, and Ada bought `razzo-da-scrivania`

- **By price, by vote, in a search.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-12 <<'JS'
  const names = page.getByRole('heading', { level: 3 })
  const sorts = page.getByRole('navigation', { name: 'Ordina per' })
  await signIn()
  await page.goto('/projects/razzo-da-scrivania')
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByRole('link', { name: 'Voto medio 4 · 1 recensione di Razzo da scrivania' })).toBeVisible()
  await page.goto('/')
  await expect(names.first()).toHaveText('Vaso a spirale')
  await shot('shop-order')
  await sorts.getByRole('link', { name: 'Prezzo più basso' }).click()
  await expect(names.first()).toHaveText('Trottola')
  await sorts.getByRole('link', { name: 'Prezzo più alto' }).click()
  await expect(names.first()).toHaveText('Paralume a coste')
  await sorts.getByRole('link', { name: 'Voto più alto' }).click()
  await expect(names).toHaveText(['Razzo da scrivania', 'Vaso a spirale', 'Ingranaggio a sedici denti', 'Paralume a coste', 'Manopola zigrinata', 'Portapenne esagonale', 'Torre degli scacchi', 'Trottola'])
  await shot('rating')
  await page.goto('/?q=or&sort=price-low')
  await expect(names).toHaveText(['Torre degli scacchi', 'Portapenne esagonale'])
  await page.getByRole('link', { name: 'English' }).click()
  await expect(names).toHaveText(['Chess rook', 'Hexagonal pen holder'])
  await page.reload()
  await expect(names).toHaveText(['Chess rook', 'Hexagonal pen holder'])
  await shot('search')
  rows('select * from reviews')
  JS
  ```

## Gotchas

- An order that doesn't exist (`/?sort=x`) is the shop's own, with no error.
- The favourites are never sorted: the latest marked comes first.
