# US-24 — Come visitatore, voglio mettere nel carrello tutti i miei preferiti insieme, così non li aggiungo uno alla volta.

On the favourites page one button puts in the cart one copy of every project marked that is not there yet, and opens the cart, which says how many were added and how many were there. No account is needed.

## Sub-features

- `us-24-add` the button, the notice in the cart, the copies already there
- `us-24-none-left` when they are all in the cart, a sentence and a link instead of the button

## How to get to it (user POV)

- A6 Preferiti — as in `US-10`, with two favourites or more (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Mark three, one of them already in the cart twice, and add them all.** Run, and once more on another new shop with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-24 <<'JS'
  const main = page.getByRole('main')
  const all = main.getByRole('button', { name: 'Aggiungi tutti al carrello' })
  const mark = async (name) => {
    await page.getByRole('button', { name: `${name} tra i preferiti` }).click()
    await expect(page.getByText(`${name} è tra i preferiti.`)).toBeAttached()
  }
  await page.goto('/')
  for (const count of [1, 2]) {
    await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
    await expect(page.getByRole('link', { name: `Carrello ${count}` })).toBeVisible()
  }
  await mark('Trottola')
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1)
  await expect(all).toHaveCount(0)
  await page.goto('/')
  await mark('Vaso a spirale')
  await mark('Razzo da scrivania')
  await page.goto('/favourites')
  await shot('button')
  await all.click()
  await expect(page).toHaveURL(/\/cart/)
  await expect(main.getByText('2 progetti aggiunti dai preferiti.')).toBeVisible()
  await expect(main.getByText('1 c’era già: le sue copie non cambiano.')).toBeVisible()
  await shot('cart')
  rows('select product_id, copies from cart_lines order by 1')
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3)
  await expect(all).toHaveCount(0)
  await expect(main.getByText('Sono già tutti nel carrello.')).toBeVisible()
  await shot('all-there')
  JS
  ```

## Gotchas

- The heart fills as it is pressed, before the favourite is saved: wait for «… è tra i preferiti.» before opening another page.
- What it says when a favourite leaves the sale with the page open is in `e2e/favourites.spec.ts`: by hand it takes a change to the database at the right moment.
