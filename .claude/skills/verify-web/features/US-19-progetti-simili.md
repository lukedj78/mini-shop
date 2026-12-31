# US-19 — Come visitatore, voglio vedere progetti simili a quello che guardo, così trovo un'alternativa senza tornare al catalogo.

«Progetti simili», at the end of a project's page: up to three projects with a label in common, the most alike first. The labels are never shown.

## Sub-features

- `us-19-order` the most labels in common first, then the closest in print time and price
- `us-19-one` a single project when nobody else is like it
- `us-19-open` a card opens its project

## How to get to it (user POV)

- A7 Pagina di un progetto — the end of `/projects/<id>` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- a new shop

- **See them and open one.** Run, and once more with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-19 <<'JS'
  const names = page.getByRole('list', { name: 'Progetti simili' }).getByRole('heading')
  await page.goto('/projects/vaso-a-spirale')
  await expect(names).toHaveText(['Paralume a coste', 'Razzo da scrivania', 'Portapenne esagonale'])
  await names.first().scrollIntoViewIfNeeded()
  await shot('three')
  await page.goto('/projects/ingranaggio-a-sedici-denti')
  await expect(names).toHaveText(['Manopola zigrinata'])
  await shot('one')
  await page.getByRole('link', { name: 'Manopola zigrinata' }).click()
  await expect(page).toHaveURL('/projects/manopola-zigrinata')
  rows('select id, labels from products order by position')
  JS
  ```

## Gotchas

- A project already in «Chi ha comprato questo ha comprato anche» is not repeated here: `e2e/similar.spec.ts`.
- What is similar is said in one place, `similarTo` in `lib/shop/related.ts`.
