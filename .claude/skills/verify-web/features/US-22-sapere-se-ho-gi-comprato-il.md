# US-22 — Come cliente, voglio sapere se ho già comprato il progetto che guardo, così non lo ricompro per sbaglio.

On the page of a project, beside the button for the cart, whoever is signed in and has bought it reads «L’hai già comprato.», with a link to their latest order of it. It can be bought again: button and price stay.

## Sub-features

- `us-22-bought` the sentence and the link to the order
- `us-22-latest` with two orders, the link goes to the latest
- `us-22-others` nothing for a visitor, for a project not bought, or for someone else

## How to get to it (user POV)

- A7 Pagina di un progetto — `/projects/<id>` (customer)

## Driving it with `drive.mjs`

Preconditions:

- a new shop: Ada has order 1001, with the Razzo da scrivania, and Grace has order 1002

- **Look as a visitor, as Ada, after buying it again, as Grace.** Run, and once more on another new shop with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-22 <<'JS'
  const said = page.getByText('L’hai già comprato.')
  const look = async (project) => {
    await page.goto(`/projects/${project}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  await look('razzo-da-scrivania')
  await expect(said).toHaveCount(0)
  await signIn()
  await look('vaso-a-spirale')
  await expect(said).toHaveCount(0)
  await look('razzo-da-scrivania')
  await expect(said).toBeVisible()
  await expect(page.getByRole('link', { name: 'Vai all’ordine 1001' })).toBeVisible()
  await shot('bought')
  await page.getByRole('button', { name: 'Aggiungi Razzo da scrivania' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await page.getByRole('button', { name: /^Paga / }).click()
  await expect(page).toHaveURL(/orders\/1003/)
  await look('razzo-da-scrivania')
  await page.getByRole('link', { name: 'Vai all’ordine 1003' }).click()
  await expect(page).toHaveURL('/orders/1003')
  rows('select number, user_id, product_id from orders join order_lines on order_number = number order by 1')
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).toHaveURL(/\/$/)
  await signIn('grace@example.com')
  await look('razzo-da-scrivania')
  await expect(said).toHaveCount(0)
  await shot('grace')
  JS
  ```

## Gotchas

- `/login` sends away whoever is signed in: sign out from `/orders` first, then sign in as somebody else.
- Only the page of the project says it: catalogue, search, favourites and assistant do not.
