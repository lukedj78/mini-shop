# US-6 — Come visitatore, voglio cercare un progetto per nome, così lo trovo subito.

A visitor types part of a name on the home page and sees only the projects that match, with the same cards and prices. The search is in the address, so it can be shared and reloaded.

## Sub-features

- `us-6-find` find by part of the name, whatever the capitals
- `us-6-a4-empty` empty state of A4 Ricerca nel catalogo: no project has that name

## How to get to it (user POV)

- A4 Ricerca nel catalogo — the field `Cerca per nome` on `/`, or `/?q=…` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Find, then find nothing.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-6 <<'JS'
  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Cerca per nome' }).fill('VASO')
  await page.getByRole('button', { name: 'Cerca' }).click()
  await expect(page).toHaveURL(/\?q=VASO$/)
  await expect(page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Aggiungi / })).toHaveCount(1)
  await shot('found')
  await page.goto('/?q=zzz')
  await expect(page.getByRole('button', { name: /^Aggiungi / })).toHaveCount(0)
  await shot('nothing')
  JS
  ```

## Gotchas

- An empty search is the whole catalogue, not an empty result.
