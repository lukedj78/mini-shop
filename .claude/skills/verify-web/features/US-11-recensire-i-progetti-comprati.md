# US-11 — Come cliente, voglio recensire i progetti che ho comprato, così chi visita sa come si stampano prima di comprarli.

Who bought a project gives it 1 to 5 stars and, if they like, a comment. Everyone reads the reviews; the catalogue shows the average.

## Sub-features

- `us-11-visitor` signed out: an invitation to sign in, which comes back to the page
- `us-11-publish` from the order: the stars are required, then the review is there at once
- `us-11-delete` its author deletes it, after a question

## How to get to it (user POV)

- A7 Pagina di un progetto — `/projects/<id>#recensioni`, from the average in the catalogue or from an order

## Driving it with `drive.mjs`

Preconditions:

- a new shop: Ada bought `razzo-da-scrivania` (order 1001) and has not reviewed it

- **Publish from the order, then delete.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-11 <<'JS'
  await signIn()
  await page.goto('/orders/1001')
  await page.getByRole('link', { name: 'Lascia una recensione di Razzo da scrivania' }).click()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByRole('main').getByText('Scegli da 1 a 5 stelle.')).toBeVisible()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByLabel('Commento, se vuoi').fill('Gira a lungo.')
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByRole('link', { name: 'Voto medio 4 · 1 recensione di Razzo da scrivania' })).toBeVisible()
  await shot('published')
  rows('select * from reviews')
  const visitor = await newVisitor()
  await visitor.goto('/')
  await expect(visitor.getByRole('link', { name: 'Voto medio 4 · 1 recensione di Razzo da scrivania' })).toBeVisible()
  await page.goto('/')
  await shot('catalogue')
  await page.goto('/projects/razzo-da-scrivania')
  await page.getByRole('button', { name: 'Elimina' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Elimina' }).click()
  await expect(page.getByText('Ancora nessuna recensione.')).toBeVisible()
  rows('select * from reviews')
  JS
  ```

## Gotchas

- Without a review the catalogue shows nothing at all: no empty stars, no zero.
- The page sends its own messages twice, on screen and in a hidden status: look for them inside `main`.
