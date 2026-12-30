import { expect, test } from '@playwright/test'
import { goneAtNextPress, register } from './helpers'

const heart = (name: string) => ({ name: `${name} tra i preferiti`, exact: true })

// One after the other: several of these take the rocket off sale, and two at once would find it already gone.
test.describe.configure({ mode: 'default' })

test('marks projects without an account and finds them again, the latest first', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await expect(page.getByRole('button', heart('Trottola'))).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: 'Preferiti 1' })).toBeVisible()
  await page.goto('/?q=vaso')
  await page.getByRole('button', heart('Vaso a spirale')).click()
  await page.getByRole('link', { name: 'Preferiti 2' }).click()

  await expect(page).toHaveURL('/favourites')
  const names = page.getByRole('heading', { level: 3 })
  await expect(names).toHaveText(['Vaso a spirale', 'Trottola'])
  await page.reload()
  await expect(names).toHaveText(['Vaso a spirale', 'Trottola'])
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()

  await page.getByRole('button', heart('Vaso a spirale')).click()
  await expect(names).toHaveText(['Trottola'])
  await page.getByRole('button', heart('Trottola')).click()
  await expect(page.getByRole('heading', { name: 'Nessun preferito' })).toBeVisible()
  await page.getByRole('link', { name: 'Vai al catalogo' }).click()
  await expect(page).toHaveURL('/')
})

test('favourites stay after signing in and go away after signing out', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await expect(page.getByRole('link', { name: 'Preferiti 1' })).toBeVisible()
  await register(page)
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])

  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Preferiti', exact: true })).toBeVisible()
  await expect(page.getByRole('button', heart('Trottola'))).toHaveAttribute('aria-pressed', 'false')
})

test('a project no longer for sale is neither shown nor counted', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'mini-shop-favourites', value: encodeURIComponent('sparito,trottola'), url: baseURL! }])
  await page.goto('/en/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Favourites 1' })).toBeVisible()
})

// With one favourite the grid goes with the card, and «Nessun preferito» takes its place.
test('why a favourite no longer on sale was not added stays on screen without the grid', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', heart('Razzo da scrivania')).click()
  await page.getByRole('link', { name: 'Preferiti 1' }).click()
  await expect(page).toHaveURL('/favourites')
  await goneAtNextPress(page, ['razzo-da-scrivania'])
  await page.getByRole('button', { name: 'Aggiungi Razzo da scrivania' }).click()
  await expect(page.getByRole('heading', { name: 'Nessun preferito' })).toBeVisible()
  // Not the region for screen readers, one pixel wide: the words a person sees.
  const notice = page.locator('[data-slot="alert"]', { hasText: 'Razzo da scrivania non è più in vendita.' })
  await expect(notice).toBeInViewport()
})

for (const [address, project, mark, gone] of [
  ['/', 'Razzo da scrivania', 'Razzo da scrivania tra i preferiti', 'Razzo da scrivania non è più in vendita.'],
  ['/en?q=rocket', 'Desk rocket', 'Desk rocket in favourites', 'Desk rocket is no longer for sale.'],
] as const) {
  test(`why the heart of a project no longer on sale did not mark it stays on screen without its card, from ${address}`, async ({ page }) => {
    await page.goto(address)
    const card = page.getByRole('listitem').filter({ hasText: project })
    await goneAtNextPress(page, ['razzo-da-scrivania'])
    await card.getByRole('button', { name: mark, exact: true }).click()
    await expect(card).toHaveCount(0)
    const notice = page.locator('[data-slot="alert"]', { hasText: gone })
    await expect(notice).toBeInViewport()
  })
}

// Taking the mark away succeeds, but the card goes with it all the same. On the favourites page it is the same button.
for (const [address, project, mark, gone] of [
  ['/', 'Razzo da scrivania', 'Razzo da scrivania tra i preferiti', 'Razzo da scrivania non è più in vendita.'],
  ['/en?q=rocket', 'Desk rocket', 'Desk rocket in favourites', 'Desk rocket is no longer for sale.'],
  ['/favourites', 'Razzo da scrivania', 'Razzo da scrivania tra i preferiti', 'Razzo da scrivania non è più in vendita.'],
] as const) {
  test(`why the card of a favourite no longer on sale went, as its heart was pressed, stays on screen, from ${address}`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', heart('Razzo da scrivania')).click()
    await expect(page.getByRole('link', { name: 'Preferiti 1' })).toBeVisible()
    await page.goto(address)
    const card = page.getByRole('listitem').filter({ hasText: project })
    await goneAtNextPress(page, ['razzo-da-scrivania'])
    await card.getByRole('button', { name: mark, exact: true }).click()
    await expect(card).toHaveCount(0)
    const notice = page.locator('[data-slot="alert"]', { hasText: gone })
    await expect(notice).toBeInViewport()
    await expect(page.getByRole('status').filter({ hasText: gone })).toHaveCount(1)
  })
}

// The server takes one action at a time: the second press is answered after the first, while its notice is just up.
test('a heart pressed before the answer about another one does not take its notice away, one pressed after it does', async ({ page }) => {
  await page.goto('/')
  const notice = page.locator('[data-slot="alert"]', { hasText: 'Razzo da scrivania non è più in vendita.' })
  let answer = () => {}
  await goneAtNextPress(page, ['razzo-da-scrivania'], new Promise<void>((resolve) => (answer = resolve)))
  await page.getByRole('button', heart('Razzo da scrivania')).click()
  await page.getByRole('button', heart('Trottola')).click()
  answer()
  // Said by the second answer, so the page has taken both.
  await expect(page.getByRole('status')).toContainText('Trottola è tra i preferiti.')
  await expect(notice).toBeVisible()
  await page.getByRole('button', heart('Vaso a spirale')).click()
  await expect(notice).toHaveCount(0)
})

test('on a small phone the favourites open from the catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await page.getByRole('link', { name: 'I tuoi preferiti (1)' }).click()
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
