# US-13 — Come cliente, voglio ricomprare un ordine già fatto, così ritrovo gli stessi progetti nel carrello senza cercarli.

A button in the order puts its projects in the cart again, at today's prices, and the cart says which order they come from and what is missing.

## Sub-features

- `us-13-again` the copies of the order, on top of those already in the cart
- `us-13-full` a project stops at 99 copies, and the notice names it
- `us-13-gone` what is no longer on sale is named; with nothing on sale a sentence takes the place of the button

## How to get to it (user POV)

- C3 Dettaglio dell'ordine — `Ricompra` on `/orders/[number]` (customer)
- A2 Carrello — the notice, on `/cart?again=[number]`

## Driving it with `drive.mjs`

Preconditions:

- signed in as `ada@example.com`, whose order 1001 holds `razzo-da-scrivania`

- **Buy again, twice.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-13 <<'JS'
  await signIn()
  await page.goto('/orders/1001')
  await shot('order')
  await page.getByRole('button', { name: 'Ricompra' }).click()
  await expect(page.getByText('I progetti dell’ordine 1001 sono nel carrello, ai prezzi di oggi.').first()).toBeVisible()
  await shot('cart')
  await page.goto('/orders/1001')
  await page.getByRole('button', { name: 'Ricompra' }).click()
  await expect(page).toHaveURL(/again=1001/)
  rows('select * from cart_lines')
  JS
  ```

 The second time the copies are twice those of the order.

## Gotchas

- The notice checks the address against the person's own order and the cart: it goes away when one of the projects is taken out, and never shows for somebody else's order.
- No project is ever off sale in a new shop: `us-13-gone` is in `e2e/buy-again.spec.ts`.
