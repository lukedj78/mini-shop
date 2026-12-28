# US-5 — Come cliente, voglio vedere i miei ordini, così controllo cosa ho comprato e scarico i file.

A customer sees their orders, the newest first, opens one and downloads the sample file of each project.

## Sub-features

- `us-5-c2-empty` empty state of C2 I miei ordini
- `us-5-c3-success` success state of C3 Dettaglio dell'ordine
- `us-5-list` the list
- `us-5-file` a file
- `us-5-other` someone else's order

## How to get to it (user POV)

- A3 Pagina non trovata — `*` (visitor)
- C2 I miei ordini — `/orders` (customer)
- C3 Dettaglio dell'ordine — `/orders/[id]` (customer)

## Driving it with `drive.mjs`

Preconditions:

- signed in as `ada@example.com`

- **Open, download, try another's.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-5 <<'JS'
  await signIn()
  await page.goto('/orders')
  await shot('list')
  await page.getByRole('link', { name: 'Apri l’ordine 1001' }).click()
  await expect(page.getByRole('heading', { name: 'Ordine 1001' })).toBeVisible()
  await shot('order')
  const file = await page.request.get('/orders/1001/files/razzo-da-scrivania')
  expect(await file.text()).toContain('Ordine: 1001')
  expect((await page.request.get('/orders/1002')).status()).toBe(404)
  rows('select number, user_id from orders')
  JS
  ```

 Order 1002 is Grace's: Ada gets the same 404 as for a number that does not exist.

## Gotchas

- A new account has no order: the empty state is there, not on the demo accounts.
