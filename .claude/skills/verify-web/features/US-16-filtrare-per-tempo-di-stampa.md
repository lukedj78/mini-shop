# US-16 — Come visitatore, voglio filtrare il catalogo per tempo di stampa, così trovo che cosa posso stampare nel tempo che ho.

Under the orders, in the catalogue and in the search, four links choose the print time: all, up to 1 hour, up to 3 hours, over 3 hours. The choice is in the address and adds up with the order and the search.

## Sub-features

- `us-16-times` the four times, and how many projects are left in the title
- `us-16-together` print time, order and search at once, after a reload and in the other language
- `us-16-none` no project in that time: a sentence, and a link that takes off only the time

## How to get to it (user POV)

- A1 Catalogo — `Tempo di stampa` on `/`, or `/?time=1h|3h|over-3h` (visitor)
- A4 Ricerca nel catalogo — the same, on `/?q=…`

## Driving it with `drive.mjs`

Preconditions:

- a new shop

- **The times, together with the rest, and none.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-16 <<'JS'
  const names = page.getByRole('heading', { level: 3 })
  const times = page.getByRole('navigation', { name: 'Tempo di stampa' })
  await page.goto('/')
  await times.getByRole('link', { name: 'Fino a 1 ora' }).click()
  await expect(names).toHaveText(['Manopola zigrinata', 'Trottola'])
  await shot('one-hour')
  await times.getByRole('link', { name: 'Più di 3 ore' }).click()
  await expect(names).toHaveText(['Vaso a spirale', 'Paralume a coste', 'Razzo da scrivania'])
  await times.getByRole('link', { name: 'Fino a 3 ore' }).click()
  await expect(names).toHaveCount(5)
  await page.getByRole('link', { name: 'Prezzo più basso' }).click()
  await expect(names.first()).toHaveText('Trottola')
  await page.getByRole('searchbox').fill('tor')
  await page.getByRole('button', { name: 'Cerca' }).click()
  await expect(names).toHaveText(['Torre degli scacchi'])
  await page.getByRole('link', { name: 'English' }).click()
  await expect(names).toHaveText(['Chess rook'])
  await page.reload()
  await expect(names).toHaveText(['Chess rook'])
  await shot('together')
  await page.goto('/?q=vaso&time=1h')
  await expect(page.getByText('Nessun progetto con «vaso» nel nome si stampa in questo tempo.')).toBeVisible()
  await shot('none')
  await page.getByRole('link', { name: 'Vedi tutti i tempi di stampa' }).click()
  await expect(names).toHaveText(['Vaso a spirale'])
  JS
  ```

## Gotchas

- 60 minutes are in "up to 1 hour", 180 in "up to 3 hours". A time that doesn't exist (`/?time=x`) shows every project, with no error.
