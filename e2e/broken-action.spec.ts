import { expect, test, type Page } from '@playwright/test'
import { accountOf, buy, price, register, review } from './helpers'

const BROKEN = 'Qualcosa non ha funzionato. Controlla la connessione e riprova.'
const notice = (page: Page) => page.getByRole('main').getByText(BROKEN)

test('without a network, adding a project says so and the page stays', async ({ page }) => {
  await page.goto('/')
  const add = page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })
  await page.context().setOffline(true)
  await add.click()
  await expect(notice(page)).toBeInViewport()
  await expect(page.getByRole('status').filter({ hasText: BROKEN })).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Otto progetti' })).toBeVisible()

  await page.context().setOffline(false)
  await add.click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await expect(notice(page)).toHaveCount(0)
})

test('in the cart, copies go back to the saved number and nothing leaves', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Vaso a spirale' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  await page.getByLabel('Codice sconto').fill('MINI15')
  await page.getByLabel('Codice sconto').press('Enter')
  const removeCode = page.getByRole('button', { name: 'Togli il codice MINI15' })
  await expect(removeCode).toBeVisible()

  await page.context().setOffline(true)
  const copies = page.getByRole('textbox', { name: 'Copie di Vaso a spirale' })
  await copies.fill('3')
  await copies.press('Enter')
  await expect(notice(page)).toBeVisible()
  await expect(copies).toHaveValue('1')
  await removeCode.click()
  await expect(notice(page)).toBeVisible()
  await expect(removeCode).toBeVisible()
  await page.getByRole('button', { name: 'Togli Vaso a spirale' }).click()
  await expect(notice(page)).toBeVisible()
  await expect(copies).toBeVisible()

  await page.context().setOffline(false)
  await page.getByRole('button', { name: 'Togli il codice MINI15' }).click()
  await expect(notice(page)).toHaveCount(0)
  await page.context().setOffline(true)
  await copies.fill('2')
  await copies.press('Enter')
  await expect(notice(page)).toBeVisible()
  await page.context().setOffline(false)
  // A form that goes through takes the notice away as well.
  await page.getByLabel('Codice sconto').fill('MINI15')
  await page.getByLabel('Codice sconto').press('Enter')
  await expect(removeCode).toBeVisible()
  await expect(notice(page)).toHaveCount(0)
  await copies.fill('3')
  await copies.press('Enter')
  await expect(page.getByRole('region', { name: 'Riepilogo' })).toContainText(`Totale${price('9,94')}`)
  await expect(copies).toHaveValue('3')
  await expect(notice(page)).toHaveCount(0)
})

test('a heart, all the favourites, an order again and signing out say so too', async ({ page }) => {
  const number = buy(await register(page), 'trottola')
  await page.goto('/')
  const heart = page.getByRole('button', { name: 'Vaso a spirale tra i preferiti' })
  await page.context().setOffline(true)
  await heart.click()
  await expect(notice(page)).toBeVisible()
  await expect(heart).toHaveAttribute('aria-pressed', 'false')
  await page.context().setOffline(false)
  await heart.click()
  await expect(heart).toHaveAttribute('aria-pressed', 'true')
  await expect(notice(page)).toHaveCount(0)
  // Two favourites: one alone has no button for all of them.
  const second = page.getByRole('button', { name: 'Trottola tra i preferiti' })
  await second.click()
  await expect(page.getByRole('link', { name: 'Preferiti 2' })).toBeVisible()

  for (const [address, name] of [
    ['/favourites', 'Aggiungi tutti al carrello'],
    [`/orders/${number}`, 'Ricompra'],
    ['/orders', 'Esci'],
  ] as const) {
    await page.goto(address)
    const button = page.getByRole('button', { name })
    await page.context().setOffline(true)
    await button.click()
    await expect(notice(page)).toBeVisible()
    await expect(button).toBeVisible()
    await page.context().setOffline(false)
    // The redirect of the action still goes through.
    await button.click()
    await expect(page).toHaveURL(name === 'Esci' ? /\/$/ : /\/cart/)
    await expect(notice(page)).toHaveCount(0)
  }
})

test('a review that could not be deleted stays, and signing out without a network loses nothing written', async ({ page }) => {
  const email = await register(page)
  buy(email, 'trottola')
  review(email, 'trottola', 4)
  await page.goto('/projects/trottola')
  await page.getByRole('button', { name: 'Elimina' }).click()
  await page.context().setOffline(true)
  await page.getByRole('alertdialog').getByRole('button', { name: 'Elimina' }).click()
  await expect(notice(page)).toBeInViewport()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Elimina' })).toBeVisible()
  await page.context().setOffline(false)

  await page.goto('/orders')
  const unsent = () => page.evaluate(() => sessionStorage.getItem('unsent-reviews'))
  // Theirs: the page takes away the words of anyone else.
  const words = JSON.stringify({ trottola: { productId: 'trottola', account: accountOf(email), draft: { stars: 4, comment: 'Gira bene' } } })
  await page.evaluate((text) => sessionStorage.setItem('unsent-reviews', text), words)
  await page.context().setOffline(true)
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(notice(page)).toBeVisible()
  expect(await unsent()).toBe(words)
  await page.context().setOffline(false)
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page.getByRole('link', { name: 'Entra' })).toBeVisible()
  expect(await unsent()).toBeNull()
})

test('a passkey, to sign in or a new one, says so too and the page stays', async ({ page }) => {
  for (const [address, name] of [
    ['/login', 'Entra con una passkey'],
    ['/passkey', 'Crea una passkey'],
  ] as const) {
    if (address === '/passkey') await register(page)
    await page.goto(address)
    const button = page.getByRole('button', { name })
    await page.context().setOffline(true)
    await button.click()
    await expect(notice(page)).toBeVisible()
    await expect(button).toBeVisible()
    await page.context().setOffline(false)
  }
})
