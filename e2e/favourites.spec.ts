import { expect, test } from '@playwright/test'
import { goneAtNextPress, register } from './helpers'

const heart = (name: string) => ({ name: `${name} tra i preferiti`, exact: true })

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

test('on a small phone the favourites open from the catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await page.getByRole('link', { name: 'I tuoi preferiti (1)' }).click()
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
