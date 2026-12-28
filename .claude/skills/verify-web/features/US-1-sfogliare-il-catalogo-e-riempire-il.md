# US-1 — Come visitatore, voglio sfogliare il catalogo e riempire il carrello, così scelgo cosa comprare.

A visitor sees eight projects with print time and price, adds them to a cart, and changes or removes the copies there. The totals follow, and the cart is still there after closing the page.

## Sub-features

- `us-1-a2-empty` empty state of A2 Carrello
- `us-1-a2-error` error state of A2 Carrello
- `us-1-add` add from the catalogue; the header counts the copies
- `us-1-copies` change the copies, from 1 to 99
- `us-1-remove` take a project out

## How to get to it (user POV)

- A1 Catalogo — `/` (visitor)
- A2 Carrello — `/cart` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Add, change, read back.** Two copies of the vase, then three. Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-1 <<'JS'
  await page.goto('/')
  const add = page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })
  await add.click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await add.click()
  await page.getByRole('link', { name: 'Carrello 2' }).click()
  const copies = page.getByRole('textbox', { name: 'Copie di Vaso a spirale' })
  await copies.fill('3')
  await copies.press('Enter')
  await expect(page.getByRole('region', { name: 'Riepilogo' })).toContainText('11,70')
  await page.reload()
  await expect(copies).toHaveValue('3')
  await shot('cart')
  rows('select product_id, copies from cart_lines')
  JS
  ```

 The total is 11,70 € (3 × 3,90 €) and the row says 3.
- **Empty it.** In the same way, `Togli Vaso a spirale` leaves `Il carrello è vuoto` with a link to the catalogue.

## Gotchas

- Copies are saved on Enter, on leaving the field or with the + and − buttons, not while typing.
- The error state is Next's error page for a fault of the server: there is no way to reach it from the interface.
