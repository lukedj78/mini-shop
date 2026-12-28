import { expect, test } from '@playwright/test'
import { fillCart, register } from './helpers'

test('the home page opens in Italian and switches to English', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Il progetto lo compri. L’oggetto lo stampi tu.')

  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You buy the design. You print the object.')
})

test('the language comes from the address, not from the browser', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
  await context.close()
})

test('an unknown address answers 404 with a way back', async ({ page }) => {
  const response = await page.goto('/non-esiste')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Questa pagina non esiste' })).toBeVisible()
  await page.getByRole('link', { name: 'Vai al catalogo' }).click()
  await expect(page).toHaveURL('/')
  // Addresses that only look like those of the server, or of a file.
  for (const address of ['/eventi', '/apiario', '/listino.html']) {
    expect((await page.goto(address))?.status(), address).toBe(404)
    await expect(page.getByRole('heading', { name: 'Questa pagina non esiste' })).toBeVisible()
  }
})

// The test book, `telefono-piccolo`: nothing leaves the screen. A cart can hold 99 copies of each project.
for (const t of [
  { path: '', add: /^Aggiungi /, cart: 'Carrello 792', orders: 'Ordini' },
  { path: '/en', add: /^Add /, cart: 'Cart 792', orders: 'Orders' },
]) {
  test(`the header of a full cart fits a small phone, from ${t.path || '/'}`, async ({ page }) => {
    await register(page)
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(t.path || '/')
    const add = page.getByRole('button', { name: t.add })
    await expect(add).toHaveCount(8)
    for (const [index, button] of (await add.all()).entries()) {
      await button.click()
      await expect(page.getByRole('link', { name: new RegExp(` ${index + 1}$`) })).toBeVisible()
    }
    await fillCart(page)
    await page.goto(`${t.path}/cart`)
    const header = page.getByRole('banner')
    await expect(header.getByRole('link', { name: t.cart })).toBeVisible()
    const orders = await header.getByRole('link', { name: t.orders }).boundingBox()
    // The page keeps 15 points of margin on each side.
    expect(Math.round(orders!.x + orders!.width)).toBeLessThanOrEqual(305)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
}
