import { expect, test } from '@playwright/test'
import { ALONE, fillCart, goneAtNextPress, price } from './helpers'

const ID = 'paralume-a-coste'
const LANGUAGES = [
  { path: '', name: 'Paralume a coste', says: ['Ventiquattro coste sottili, da provare in un filamento chiaro.', '6 h 20 min di stampa', price('4,20')], mark: 'Paralume a coste tra i preferiti', add: 'Aggiungi Paralume a coste', cart: 'Carrello 1', reviews: 'Recensioni', favourites: 'Preferiti 1', back: 'Torna al catalogo' },
  { path: '/en', name: 'Ribbed lampshade', says: ['Twenty-four thin ribs, best in a light filament.', '6 h 20 min to print', '€4.20'], mark: 'Ribbed lampshade in favourites', add: 'Add Ribbed lampshade', cart: 'Cart 1', reviews: 'Reviews', favourites: 'Favourites 1', back: 'Back to the catalogue' },
]

for (const t of LANGUAGES) {
  test(`a project opens from its name and its drawing, with all it takes to choose it, from ${t.path || '/'}`, async ({ page }) => {
    const main = page.getByRole('main')
    const address = `${t.path}/projects/${ID}`
    const name = main.getByRole('link', { name: t.name, exact: true })
    await page.goto(t.path || '/')
    await name.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(address)
    await expect(page).toHaveTitle(`${t.name} | Mini Shop`)
    await expect(main.getByRole('heading', { level: 1, name: t.name })).toBeVisible()
    await expect(main.locator(`[data-surface="plate"] img[src="/art/${ID}.svg"]`)).toBeVisible()
    for (const said of t.says) await expect(main.getByText(said, { exact: true })).toBeVisible()
    await expect(main.getByRole('heading', { level: 2, name: t.reviews, exact: true })).toBeVisible()

    // Adding leaves the person here, and so does the heart.
    await main.getByRole('button', { name: t.add }).click()
    await expect(page.getByRole('link', { name: t.cart })).toBeVisible()
    await main.getByRole('button', { name: t.mark, exact: true }).click()
    await expect(page.getByRole('link', { name: t.favourites })).toBeVisible()
    await expect(page).toHaveURL(address)

    await main.getByRole('link', { name: t.back }).click()
    await expect(page).toHaveURL(`${t.path || '/'}#${ID}`)
    for (const from of [`${t.path || '/'}?q=${encodeURIComponent(t.name)}`, `${t.path}/favourites`]) {
      await page.goto(from)
      await expect(name).toHaveCount(1)
      // The drawing, away from the heart in its corner.
      await main.locator('li [data-surface="plate"]').click({ position: { x: 20, y: 20 } })
      await expect(page).toHaveURL(address)
    }
  })
}

test('a project already at 99 copies says so on its page', async ({ page }) => {
  await page.goto(`/projects/${ID}`)
  const add = page.getByRole('button', { name: 'Aggiungi Paralume a coste' })
  await add.click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await fillCart(page)
  await add.click()
  await expect(page.locator('[data-slot="alert"]', { hasText: 'Paralume a coste è già a 99 copie' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Carrello 99' })).toBeVisible()
})

for (const press of ['Aggiungi Paralume a coste', 'Paralume a coste tra i preferiti']) {
  test(`a project that has left the sale says so on its page, at «${press}»`, ALONE, async ({ page }) => {
    await page.goto(`/projects/${ID}`)
    await goneAtNextPress(page, [ID])
    await page.getByRole('button', { name: press, exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Questa pagina non esiste' })).toBeVisible()
    await expect(page.locator('[data-slot="alert"]', { hasText: 'Paralume a coste non è più in vendita.' })).toBeInViewport()
  })
}

test('a project that is not on sale has no page, nor has its old address', async ({ page }) => {
  for (const path of ['/projects/non-piu-in-vendita', '/projects/non-piu-in-vendita/reviews', '/en/projects/non-piu-in-vendita']) {
    expect((await page.goto(path))?.status(), path).toBe(404)
    await expect(page.getByRole('heading', { name: /Questa pagina non esiste|This page doesn’t exist/ })).toBeVisible()
  }
})
