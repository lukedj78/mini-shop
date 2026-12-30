import { expect, test, type Page } from '@playwright/test'
import { ALONE, buy, fillCart, goneAtNextPress, readCode, register } from './helpers'

const again = (page: Page) => page.getByRole('button', { name: 'Ricompra' })
const copies = (page: Page, name: string) => page.getByRole('textbox', { name: `Copie di ${name}` }).or(page.getByRole('spinbutton', { name: `Copie di ${name}` }))
const spoken = (page: Page) => page.getByRole('status').filter({ hasText: 'sono nel carrello' })

test('an order goes back in the cart, on top of what is there, at the prices of today', async ({ page }) => {
  // Paid 0.35 € each: today the vase costs 3.90 €.
  const number = buy(await register(page), 'vaso-a-spirale', 'trottola')
  await page.goto('/?q=trottola')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()

  await page.goto(`/orders/${number}`)
  await again(page).click()
  await expect(page).toHaveURL(`/cart?again=${number}`)
  await expect(page.getByRole('link', { name: 'Carrello 3' })).toBeVisible()
  await expect(copies(page, 'Trottola')).toHaveValue('2')
  await expect(copies(page, 'Vaso a spirale')).toHaveValue('1')
  await expect(page.getByRole('main').getByText('3,90 € a copia')).toBeVisible()
  const notice = page.getByRole('main').getByText(`I progetti dell’ordine ${number} sono nel carrello, ai prezzi di oggi.`)
  await expect(notice).toBeVisible()
  await expect(spoken(page)).toBeAttached()

  // It says what the cart holds: with one of them taken out it would be false.
  await page.getByRole('button', { name: 'Togli Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await expect(notice).toHaveCount(0)
})

test('a project stops at 99 copies, and the cart says which', async ({ page }) => {
  const number = buy(await register(page), 'vaso-a-spirale', 'trottola')
  await page.goto('/?q=trottola')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await fillCart(page)
  await page.goto(`/orders/${number}`)
  await again(page).click()
  await expect(page.getByRole('main').getByText('Al massimo di 99 copie, quindi non tutte aggiunte: Trottola.')).toBeVisible()
  await expect(copies(page, 'Trottola')).toHaveValue('99')
  await expect(copies(page, 'Vaso a spirale')).toHaveValue('1')
})

test('what is no longer on sale is named, and an order with nothing on sale has no button', async ({ page }) => {
  const email = await register(page)
  // The names of these two lines are their ids: no such project is on sale.
  const some = buy(email, 'trottola', 'lampada-sparita', 'vaso-sparito')
  await page.goto(`/orders/${some}`)
  await again(page).click()
  await expect(page.getByRole('main').getByText('lampada-sparita e vaso-sparito non sono più in vendita e non sono stati aggiunti.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()

  const none = buy(email, 'lampada-sparita')
  await page.goto(`/orders/${none}`)
  await expect(page.getByText('Nessuno di questi progetti è ancora in vendita')).toBeVisible()
  await expect(again(page)).toHaveCount(0)
  // Nor does the cart, which holds something else, say that they are in it.
  await page.goto(`/cart?again=${none}`)
  await expect(page.getByRole('heading', { name: 'Carrello' })).toBeVisible()
  await expect(page.getByText(`ordine ${none}`)).toHaveCount(0)
})

test('another person’s order says nothing in the cart, and who is signed out is asked to sign in', async ({ page, browser }) => {
  const email = await register(page)
  const number = buy(email, 'trottola')
  await page.goto(`/orders/${number}`)
  const button = again(page)
  await expect(button).toBeVisible()

  const other = await browser.newPage()
  await register(other)
  await other.goto('/?q=trottola')
  await other.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(other.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await other.goto(`/cart?again=${number}`)
  await expect(other.getByRole('heading', { name: 'Carrello' })).toBeVisible()
  await expect(other.getByText(`ordine ${number}`)).toHaveCount(0)

  // The session ends while the page is open.
  await page.context().clearCookies()
  await button.click()
  await expect(page).toHaveURL(`/login?next=%2Forders%2F${number}`)
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await page.getByRole('textbox', { name: 'Codice' }).fill(await readCode(page))
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(`/orders/${number}`)
})

test('in English too, and it says why when the last one goes off sale at the press', ALONE, async ({ page }) => {
  const number = buy(await register(page), 'trottola')
  await page.goto(`/en/orders/${number}`)
  await goneAtNextPress(page, ['trottola'])
  await page.getByRole('button', { name: 'Buy again' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'None of these designs is still for sale' })).toBeAttached()
  await expect(page).toHaveURL(`/en/orders/${number}`)
  await page.unrouteAll()
  await page.goto(`/en/orders/${number}`)
  await page.getByRole('button', { name: 'Buy again' }).click()
  await expect(page).toHaveURL(`/en/cart?again=${number}`)
  await expect(page.getByRole('main').getByText(`The designs of order ${number} are in the cart, at today’s prices.`)).toBeVisible()
})
