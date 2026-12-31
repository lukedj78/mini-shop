import { expect, test } from '@playwright/test'
import { ALONE, goneAtNextPress, register } from './helpers'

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

test('favourites stay after signing in and go away after signing out', async ({ page, context, baseURL }) => {
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await expect(page.getByRole('link', { name: 'Preferiti 1' })).toBeVisible()
  await register(page)
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])

  // What the cart still had to say of them goes too.
  await context.addCookies([{ name: 'mini-shop-favourites-gone', value: encodeURIComponent('["Vaso"]'), url: baseURL! }])
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Preferiti', exact: true })).toBeVisible()
  expect((await context.cookies()).filter(({ name }) => name.startsWith('mini-shop-favourites'))).toEqual([])
  await expect(page.getByRole('button', heart('Trottola'))).toHaveAttribute('aria-pressed', 'false')
})

test('a project no longer for sale is neither shown nor counted', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'mini-shop-favourites', value: encodeURIComponent('sparito,trottola'), url: baseURL! }])
  await page.goto('/en/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Favourites 1' })).toBeVisible()
})

// With one favourite the grid goes with the card, and «Nessun preferito» takes its place.
test('why a favourite no longer on sale was not added stays on screen without the grid', ALONE, async ({ page }) => {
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
  test(`why the heart of a project no longer on sale did not mark it stays on screen without its card, from ${address}`, ALONE, async ({ page }) => {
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
  test(`why the card of a favourite no longer on sale went, as its heart was pressed, stays on screen, from ${address}`, ALONE, async ({ page }) => {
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
test('a heart pressed before the answer about another one does not take its notice away, one pressed after it does', ALONE, async ({ page }) => {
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

test('adding them all says which left the sale meanwhile, in the cart or here when none is left', ALONE, async ({ page }) => {
  const all = page.getByRole('main').getByRole('button', { name: 'Aggiungi tutti al carrello' })
  await page.goto('/')
  for (const name of ['Trottola', 'Razzo da scrivania']) await page.getByRole('button', heart(name)).click()
  await expect(page.getByRole('link', { name: 'Preferiti 2' })).toBeVisible()
  await page.goto('/favourites')
  await goneAtNextPress(page, ['trottola', 'razzo-da-scrivania'])
  await all.click()
  await expect(page.locator('[data-slot="alert"]')).toContainText('Trottola non è più in vendita.')
  await expect(page.locator('[data-slot="alert"]')).toContainText('Razzo da scrivania non è più in vendita.')
  await expect(page).toHaveURL('/favourites')
  await page.unrouteAll()

  await page.goto('/favourites')
  await goneAtNextPress(page, ['trottola'])
  await all.click()
  await expect(page).toHaveURL('/cart?favourites=1&there=0')
  await expect(page.getByRole('main').getByText('1 progetto aggiunto dai preferiti.')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Trottola non è più in vendita e non è stato aggiunto.' })).toBeAttached()
  await page.unrouteAll()

  // Not said again the next time, when nothing has gone: the spinning top is back.
  await page.goto('/')
  await page.getByRole('button', heart('Vaso a spirale')).click()
  await expect(page.getByRole('link', { name: 'Preferiti 3' })).toBeVisible()
  await page.goto('/favourites')
  await all.click()
  await expect(page).toHaveURL('/cart?favourites=2&there=1')
  await expect(page.getByRole('main').getByText('2 progetti aggiunti dai preferiti.')).toBeVisible()
  await expect(page.getByRole('main').getByText('non è più in vendita')).toHaveCount(0)
})

test('on a small phone the favourites open from the catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('button', heart('Trottola')).click()
  await page.getByRole('link', { name: 'I tuoi preferiti (1)' }).click()
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('all the favourites go in the cart with one button, without those already there', async ({ page }) => {
  const main = page.getByRole('main')
  const all = main.getByRole('button', { name: 'Aggiungi tutti al carrello' })
  const copies = (name: string) => main.getByRole('textbox', { name: `Copie di ${name}` }).or(main.getByRole('spinbutton', { name: `Copie di ${name}` }))
  const mark = async (name: string, count: number) => {
    await page.getByRole('button', heart(name)).click()
    await expect(page.getByRole('link', { name: `Preferiti ${count}` })).toBeVisible()
  }
  await page.goto('/')
  await mark('Trottola', 1)
  await page.goto('/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Trottola'])
  await expect(all).toHaveCount(0)
  for (const count of [1, 2]) {
    await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
    await expect(page.getByRole('link', { name: `Carrello ${count}` })).toBeVisible()
  }

  await page.goto('/')
  await mark('Vaso a spirale', 2)
  await mark('Razzo da scrivania', 3)
  await page.goto('/favourites')
  await all.dblclick()
  await expect(page).toHaveURL('/cart?favourites=2&there=1')
  await expect(page.getByRole('link', { name: 'Carrello 4' })).toBeVisible()
  await expect(copies('Trottola')).toHaveValue('2')
  await expect(main.getByText('2 progetti aggiunti dai preferiti.')).toBeVisible()
  await expect(main.getByText('1 c’era già: le sue copie non cambiano.')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: '2 progetti aggiunti dai preferiti. 1 c’era già' })).toBeAttached()

  // They are still marked, and there is nothing left to add.
  await page.goto('/en/favourites')
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3)
  await expect(main.getByRole('button', { name: 'Add them all to the cart' })).toHaveCount(0)
  await expect(main.getByText('They are all in the cart already.')).toBeVisible()
  await main.getByRole('link', { name: 'Go to the cart' }).click()
  await expect(page).toHaveURL('/en/cart')

  // Another favourite, added later: the numbers are no longer those of the address.
  const notice = main.getByText('aggiunti dai preferiti')
  await page.goto('/cart?favourites=2&there=1')
  await expect(notice).toBeVisible()
  await page.goto('/')
  await mark('Manopola zigrinata', 4)
  await page.getByRole('button', { name: 'Aggiungi Manopola zigrinata' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 5' })).toBeVisible()
  await page.goto('/cart?favourites=2&there=1')
  await expect(copies('Manopola zigrinata')).toHaveValue('1')
  await expect(notice).toHaveCount(0)

  // It goes as soon as one of them leaves the cart too.
  await page.goto('/cart?favourites=2&there=2')
  await expect(notice).toBeVisible()
  await page.getByRole('button', { name: 'Togli Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 3' })).toBeVisible()
  await expect(notice).toHaveCount(0)
})
