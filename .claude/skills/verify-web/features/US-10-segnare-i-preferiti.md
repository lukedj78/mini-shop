# US-10 — Come visitatore, voglio segnare i progetti che mi piacciono, così li ritrovo senza cercarli.

A visitor presses the heart on a project and finds it again on the favourites page, with no account. The list is in a cookie of that browser (`mini-shop-favourites`), not in the database.

## Sub-features

- `us-10-mark` mark and unmark, in the catalogue and in the search
- `us-10-a6-empty` empty state of A6 Preferiti
- `us-10-sign-out` signing out empties the list

## How to get to it (user POV)

- A6 Preferiti — `Preferiti` in the header on a computer, `I tuoi preferiti (n)` in the catalogue on a phone, or `/favourites` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Mark, find again, sign out.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-10 <<'JS'
  const heart = (name) => page.getByRole('button', { name: `${name} tra i preferiti` })
  await page.goto('/favourites')
  await shot('empty')
  await page.goto('/')
  await heart('Trottola').click()
  await heart('Vaso a spirale').click()
  await expect(page.getByRole('link', { name: 'Preferiti 2' })).toBeVisible()
  await shot('marked')
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Vaso a spirale', 'Trottola'])
  await shot('favourites')
  await signIn()
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(2)
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { name: 'Nessun preferito' })).toBeVisible()
  await shot('after-sign-out')
  JS
  ```

## Gotchas

- The header has no `Preferiti` entry under 768 points: there is no room beside a full cart. With `--phone` use the link in the catalogue.
- `/favourites` is not a place the sign-in returns to: it never asks to sign in.
