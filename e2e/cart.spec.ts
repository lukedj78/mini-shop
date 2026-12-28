import { expect, test } from '@playwright/test'
import { price } from './helpers'

test('from the catalogue to a cart with a discount', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Otto progetti' })).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: 'Vaso a spirale' })).toContainText(price('3,90'))

  const add = page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })
  await add.click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await add.click()
  await page.getByRole('link', { name: 'Carrello 2' }).click()

  const copies = page.getByRole('textbox', { name: 'Copie di Vaso a spirale' })
  await expect(copies).toHaveValue('2')
  await copies.fill('3')
  await copies.press('Enter')
  const summary = page.getByRole('region', { name: 'Riepilogo' })
  await expect(summary).toContainText(`Totale${price('11,70')}`)

  await page.getByRole('button', { name: 'Applica' }).click()
  await expect(summary).toContainText('Scrivi un codice.')
  const code = page.getByLabel('Codice sconto')
  await expect(code).toBeFocused()
  await code.fill('ESTATE20')
  await code.press('Enter')
  await expect(summary).toContainText('Questo codice è scaduto.')
  await code.fill('drago')
  await code.press('Enter')
  await expect(summary).toContainText('Questo codice non esiste.')
  await code.fill(' mini15 ')
  await code.press('Enter')
  await expect(summary).toContainText('Codice MINI15 applicato')
  await expect(summary).toContainText(`Totale${price('9,94')}`)

  await page.reload()
  await expect(summary).toContainText(`Totale${price('9,94')}`)
  await page.getByRole('button', { name: 'Togli il codice MINI15' }).click()
  await expect(summary).toContainText(`Totale${price('11,70')}`)
})

test('the cart opens before anything was chosen', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Carrello', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Il carrello è vuoto' })).toBeVisible()
  await page.getByRole('link', { name: 'Vai al catalogo' }).click()
  await expect(page.getByRole('heading', { name: 'Otto progetti' })).toBeVisible()
})

test('emptying the cart leads back to the catalogue', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  await page.getByRole('button', { name: 'Togli Trottola' }).click()
  await expect(page.getByRole('heading', { name: 'Il carrello è vuoto' })).toBeVisible()
  await page.getByRole('link', { name: 'Vai al catalogo' }).click()
  await expect(page.getByRole('heading', { name: 'Otto progetti' })).toBeVisible()
})

test('an empty number goes back to the saved copies', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  const copies = page.getByRole('textbox', { name: 'Copie di Trottola' })
  await copies.fill('')
  await copies.blur()
  await expect(copies).toHaveValue('1')
  await copies.fill('500')
  await copies.blur()
  await expect(copies).toHaveValue('99')
  await expect(page.getByRole('link', { name: 'Carrello 99' })).toBeVisible()
})

test('a number corrected before the first one is saved is the one that stays', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  const copies = page.getByRole('textbox', { name: 'Copie di Trottola' })
  await expect(copies).toHaveValue('1')
  let sent = 0
  await page.route('**/cart', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    sent += 1
    await new Promise((resolve) => setTimeout(resolve, 600))
    await route.continue()
  })
  await page.getByRole('button', { name: 'Una copia in più di Trottola' }).click()
  await page.getByRole('button', { name: 'Una copia in meno di Trottola' }).click()
  await expect(copies).toHaveValue('1')
  await expect.poll(() => sent).toBe(2)
  await page.waitForLoadState('networkidle')
  await expect(copies).toHaveValue('1')
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.reload()
  await expect(copies).toHaveValue('1')
})
