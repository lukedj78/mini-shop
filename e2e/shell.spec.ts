import { expect, test } from '@playwright/test'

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

test('the footer says in both languages that no payment is real', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('contentinfo')).toContainText('nessun pagamento è reale')
  await page.goto('/en')
  await expect(page.getByRole('contentinfo')).toContainText('no payment is real')
})
