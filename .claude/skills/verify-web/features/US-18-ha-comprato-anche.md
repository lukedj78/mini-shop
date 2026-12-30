# US-18 — Come visitatore, voglio vedere che cosa ha comprato anche chi ha comprato un progetto, così scopro progetti che stanno bene insieme.

«Chi ha comprato questo ha comprato anche», under the reviews of a project: up to three projects on sale that at least three different people bought with it, in one order or in more.

## Sub-features

- `us-18-three` nothing with two people, a card in both projects' pages with the third
- `us-18-open` a card opens its project

## How to get to it (user POV)

- A7 Pagina di un progetto — under the reviews of `/projects/<id>` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- a new shop

- **Three people buy the same two projects.** Run, and once more on another new shop with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-18 <<'JS'
  const box = page.getByRole('heading', { name: 'Chi ha comprato questo ha comprato anche' })
  for (const person of [1, 2, 3]) {
    await context.clearCookies()
    for (const [project, count] of [['trottola', 1], ['vaso-a-spirale', 2]]) {
      await page.goto(`/projects/${project}`)
      await page.getByRole('button', { name: /^Aggiungi/ }).click()
      await expect(page.getByRole('link', { name: `Carrello ${count}` })).toBeVisible()
    }
    await page.goto('/register?next=/checkout')
    await page.getByLabel('Nome').fill('Prova')
    await page.getByLabel('Email').fill(`prova-${person}-${Date.now()}@example.com`)
    await page.getByRole('button', { name: 'Ricevi un codice' }).click()
    await page.getByRole('textbox', { name: 'Codice' }).fill((await page.getByTestId('inbox-code').textContent()).replace(/\s/g, ''))
    await page.getByRole('button', { name: 'Conferma' }).click()
    await page.getByRole('link', { name: 'Non ora' }).click()
    await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
    await page.getByRole('button', { name: /^Paga / }).click()
    await expect(page).toHaveURL(/orders\/\d+/)
    await page.goto('/projects/vaso-a-spirale')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(box).toHaveCount(person < 3 ? 0 : 1)
  }
  await box.scrollIntoViewIfNeeded()
  await shot('box')
  await page.getByRole('link', { name: 'Trottola' }).click()
  await expect(page).toHaveURL('/projects/trottola')
  await expect(page.getByRole('link', { name: 'Vaso a spirale' })).toBeVisible()
  rows('select user_id, product_id from orders join order_lines on order_number = number order by 1, 2')
  JS
  ```

## Gotchas

- The page never says how many people, nor who: the order of the cards is in `tests/related.test.ts`.
