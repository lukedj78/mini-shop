# US-15 — Come visitatore, voglio una pagina per ogni progetto, così lo guardo bene prima di comprarlo e posso condividerne l'indirizzo.

Every project on sale has an address of its own, with drawing, description, print time, price, heart, «Aggiungi» and its reviews.

## Sub-features

- `us-15-open` from the name and the drawing in the catalogue, the search and the favourites, and from the assistant's card
- `us-15-reviews` the average vote and the links of an order open it at the reviews; so does the old address `/projects/<id>/reviews`
- `us-15-add` a copy goes in the cart and the page stays
- `us-15-none` a project not on sale is «Questa pagina non esiste»

## How to get to it (user POV)

- A7 Pagina di un progetto — `/projects/<id>` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- a new shop

- **Open it, add, and come back by the old address.** Run, and once more with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-15 <<'JS'
  await page.goto('/')
  await page.getByRole('link', { name: 'Vaso a spirale', exact: true }).click()
  await expect(page).toHaveURL('/projects/vaso-a-spirale')
  await expect(page).toHaveTitle('Vaso a spirale | Mini Shop')
  await page.getByRole('button', { name: 'Aggiungi Vaso a spirale' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await expect(page).toHaveURL('/projects/vaso-a-spirale')
  await shot('project')
  rows('select product_id, copies from cart_lines')
  await page.goto('/projects/vaso-a-spirale/reviews')
  await expect(page).toHaveURL('/projects/vaso-a-spirale#recensioni')
  expect((await page.goto('/projects/non-esiste')).status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Questa pagina non esiste' })).toBeVisible()
  JS
  ```

## Gotchas

- The drawing's link is hidden from screen readers and the keyboard, as the name under it goes to the same page: `getByRole` finds only the name.
