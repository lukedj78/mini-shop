# US-20 — Come visitatore, voglio tornare al catalogo come l'avevo lasciato, così non rifaccio filtro e ricerca per ogni progetto che guardo

«Torna al catalogo», on a project's page, goes back to the search, the print time and the order last seen in this tab. The project's address never says them.

## Sub-features

- `us-20-back` the same list, near the project
- `us-20-across` it holds from one project to another and in the other language
- `us-20-new` a tab that has not seen the catalogue goes back to all of it

## How to get to it (user POV)

- A7 Pagina di un progetto — the first link of `/projects/<id>` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Leave and come back.** Run, and once more with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-20 <<'JS'
  await page.goto('/projects/trottola')
  await expect(page.getByRole('link', { name: 'Torna al catalogo' })).toHaveAttribute('href', '/#trottola')
  await page.goto('/?sort=price-low&time=over-3h')
  await page.getByRole('heading', { name: 'Vaso a spirale' }).getByRole('link').click()
  await page.getByRole('list', { name: 'Progetti simili' }).getByRole('link', { name: 'Razzo da scrivania' }).click()
  await expect(page).toHaveURL('/projects/razzo-da-scrivania')
  await page.getByRole('link', { name: 'Torna al catalogo' }).click()
  await expect(page).toHaveURL('/?sort=price-low&time=over-3h#razzo-da-scrivania')
  await expect(page.locator('#razzo-da-scrivania')).toBeInViewport()
  await shot('back')
  JS
  ```

## Gotchas

- What is kept is in `sessionStorage`, key `last-catalogue`: one for each tab. A browser that refuses it goes back to the whole catalogue.
