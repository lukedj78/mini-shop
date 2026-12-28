# US-4 — Come cliente, voglio pagare il carrello, così completo l'acquisto.

A customer pays the cart with one of two test cards. The good one makes an order and empties the cart; the other is declined and leaves everything as it was.

## Sub-features

- `us-4-c1-error` error state of C1 Pagamento
- `us-4-c3-success` success state of C3 Dettaglio dell'ordine
- `us-4-pay` a payment that goes through
- `us-4-declined` a declined card
- `us-4-changed` a total that changed in another tab

## How to get to it (user POV)

- C1 Pagamento — `/checkout` (customer)
- C3 Dettaglio dell'ordine — `/orders/[id]` (customer)

## Driving it with `drive.mjs`

Preconditions:

- signed in, with something in the cart

- **Declined, then paid.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-4 <<'JS'
  await signIn()
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Usa la carta 4000 0000 0000 0002' }).click()
  await page.getByRole('button', { name: /^Paga / }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'rifiutat' })).toBeVisible()
  await shot('declined')
  rows('select count(*) as orders from orders')
  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await page.getByRole('button', { name: /^Paga / }).click()
  await expect(page).toHaveURL(/orders\/\d+/)
  await shot('paid')
  rows('select number, user_id, total_cents from orders')
  rows('select count(*) as lines_left from cart_lines')
  JS
  ```

 Two orders (the seeded ones) after the refusal, three after the payment, and no line left in the cart.

## Gotchas

- Only the two cards written on the page exist. Never type any other number.
- The button asks for the person's permission only when an agent presses it through the page's tools, not when Playwright clicks.
