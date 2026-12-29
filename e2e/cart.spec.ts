import { expect, test } from '@playwright/test'
import { fillCart, price } from './helpers'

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

for (const [address, add, added, full] of [
  ['/', 'Aggiungi Trottola', 'Trottola è nel carrello.', 'Trottola è già a 99 copie, il massimo: non ne è stata aggiunta un’altra.'],
  ['/en', 'Add Spinning top', 'Spinning top is in the cart.', 'Spinning top is already at 99 copies, the maximum: no copy was added.'],
] as const) {
  test(`a copy over the limit is not announced as added, from ${address}`, async ({ page }) => {
    await page.goto(address)
    const said = page.getByRole('status')
    await page.getByRole('button', { name: add }).click()
    await expect(said).toContainText(added)
    await page.goto('/cart')
    const copies = page.getByRole('textbox', { name: 'Copie di Trottola' })
    await copies.fill('99')
    await copies.blur()
    await expect(page.getByRole('link', { name: 'Carrello 99' })).toBeVisible()
    await page.goto(address)
    await page.getByRole('button', { name: add }).click()
    await expect(said).toContainText(full)
    await expect(page.getByRole('link', { name: /^(Carrello|Cart) 99$/ })).toBeVisible()
  })
}

for (const [address, project, add, cart, full, gone] of [
  ['/', 'Trottola', 'Aggiungi Trottola', 'Carrello', 'Trottola è già a 99 copie, il massimo: non ne è stata aggiunta un’altra.', 'Trottola non è più in vendita.'],
  ['/en', 'Spinning top', 'Add Spinning top', 'Cart', 'Spinning top is already at 99 copies, the maximum: no copy was added.', 'Spinning top is no longer for sale.'],
] as const) {
  // The region for screen readers is outside the card and one pixel wide: only the card's own text counts here.
  test(`why a copy was not added is on screen, beside its button, from ${address}`, async ({ page }) => {
    await page.goto(address)
    const card = page.getByRole('listitem').filter({ hasText: project })
    const button = card.getByRole('button', { name: add })
    await button.click()
    await expect(page.getByRole('link', { name: `${cart} 1` })).toBeVisible()
    await fillCart(page)
    await button.click()
    await expect(page.getByRole('link', { name: `${cart} 99` })).toBeVisible()
    await expect(card.getByText(full)).toBeInViewport()
    await expect(button).toBeEnabled()
  })

  test(`a project no longer for sale says so on screen, until a copy is added, from ${address}`, async ({ page }) => {
    await page.goto(address)
    const card = page.getByRole('listitem').filter({ hasText: project })
    // The project leaves the catalogue while the page is open: taking it from the database would take it from the other tests too.
    await page.route('**', (route) =>
      route.request().method() === 'POST' ? route.continue({ postData: route.request().postData()?.replace('trottola', 'sparito') }) : route.fallback(),
    )
    await card.getByRole('button', { name: add }).click()
    await expect(card.getByText(gone)).toBeInViewport()
    await page.unroute('**')
    await card.getByRole('button', { name: add }).click()
    await expect(page.getByRole('link', { name: `${cart} 1` })).toBeVisible()
    await expect(card.getByText(gone)).toHaveCount(0)
  })
}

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
