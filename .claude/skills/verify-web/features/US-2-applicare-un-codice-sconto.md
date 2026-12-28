# US-2 — Come visitatore, voglio applicare un codice sconto, così pago meno.

In the cart a visitor applies one discount code at a time. The discount is rounded to the cent on the subtotal and stays while the cart changes.

## Sub-features

- `us-2-a2-empty` empty state of A2 Carrello
- `us-2-a2-error` error state of A2 Carrello
- `us-2-apply` a good code, in any case and with spaces around
- `us-2-expired` an expired code
- `us-2-expired-in-cart` a code that expired after it was applied: the cart says it, and the price is full
- `us-2-unknown` a code that does not exist
- `us-2-remove` take the code off

## How to get to it (user POV)

- A2 Carrello — `/cart` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- one project in the cart

- **Refused, then applied.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-2 <<'JS'
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Vaso a spirale' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  const summary = page.getByRole('region', { name: 'Riepilogo' })
  const code = page.getByLabel('Codice sconto')
  await code.fill('ESTATE20')
  await code.press('Enter')
  await expect(summary).toContainText('Questo codice è scaduto.')
  await shot('expired')
  await code.fill(' mini15 ')
  await code.press('Enter')
  await expect(summary).toContainText('Codice MINI15 applicato')
  await expect(summary).toContainText('3,31')
  await shot('applied')
  rows('select discount_code from carts')
  JS
  ```

 15% of 3,90 € is 0,585 €, rounded to 0,59 €: the total is 3,31 €.

## Gotchas

- For a code that expires during the run, add one to `discount_codes` in the run's database (`data` in `.verification/run.json`) with an `expires_at` half a minute away. The rule on who still pays the discounted price is in the PRD, US-2.
- The rounding rule is in `lib/shop/totals.ts` and in the PRD; do not work it out from a screenshot.
