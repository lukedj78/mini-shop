import { expect, test } from '@playwright/test'
import { ALONE, fillCart, goneAtNextPress, price } from './helpers'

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

for (const [address, project, add, cart, full] of [
  ['/', 'Trottola', 'Aggiungi Trottola', 'Carrello', 'Trottola è già a 99 copie, il massimo: non ne è stata aggiunta un’altra.'],
  ['/en', 'Spinning top', 'Add Spinning top', 'Cart', 'Spinning top is already at 99 copies, the maximum: no copy was added.'],
] as const) {
  // The region for screen readers is outside the card and one pixel wide: only the card's own text counts here.
  test(`why a copy over the limit was not added is on screen, until one is, from ${address}`, async ({ page }) => {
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
    // Copies taken away in another tab: there is room again.
    const other = await page.context().newPage()
    await other.goto('/cart')
    const copies = other.getByRole('textbox', { name: 'Copie di Trottola' })
    await copies.fill('50')
    await copies.blur()
    await expect(other.getByRole('link', { name: 'Carrello 50' })).toBeVisible()
    await button.click()
    await expect(page.getByRole('link', { name: `${cart} 51` })).toBeVisible()
    await expect(card.getByText(full)).toHaveCount(0)
  })
}

// The projects here are in no other test. From the search the grid goes too, with its only result.
for (const [address, id, project, add, gone] of [
  ['/', 'manopola-zigrinata', 'Manopola zigrinata', 'Aggiungi Manopola zigrinata', 'Manopola zigrinata non è più in vendita.'],
  ['/en?q=rook', 'torre-degli-scacchi', 'Chess rook', 'Add Chess rook', 'Chess rook is no longer for sale.'],
] as const) {
  test(`why a project no longer on sale was not added stays on screen without its card, from ${address}`, ALONE, async ({ page }) => {
    await page.goto(address)
    const card = page.getByRole('listitem').filter({ hasText: project })
    await goneAtNextPress(page, [id])
    await card.getByRole('button', { name: add }).click()
    await expect(card).toHaveCount(0)
    // Not the region for screen readers, one pixel wide: the words a person sees.
    const notice = page.locator('[data-slot="alert"]', { hasText: gone })
    await expect(notice).toBeInViewport()
  })
}

// The server takes one action at a time: the second press is answered after the first, while its notice is just up.
test('a press made before the answer about a project no longer on sale does not take its notice away', ALONE, async ({ page }) => {
  await page.goto('/')
  const notice = page.locator('[data-slot="alert"]', { hasText: 'Ingranaggio a sedici denti non è più in vendita.' })
  let answer = () => {}
  await goneAtNextPress(page, ['ingranaggio-a-sedici-denti'], new Promise<void>((resolve) => (answer = resolve)))
  await page.getByRole('button', { name: 'Aggiungi Ingranaggio a sedici denti' }).click()
  await page.getByRole('button', { name: 'Aggiungi Vaso a spirale' }).click()
  answer()
  // Said by the second answer, so the page has taken both.
  await expect(page.getByRole('status')).toContainText('Vaso a spirale è nel carrello.')
  await expect(notice).toBeVisible()
})

test('the notice names every project no longer on sale, and goes away at the next press and at the next search', ALONE, async ({ page }) => {
  await page.goto('/')
  const notice = page.locator('[data-slot="alert"]', { hasText: 'non è più in vendita.' })
  let answer = () => {}
  await goneAtNextPress(page, ['paralume-a-coste', 'portapenne-esagonale'], new Promise<void>((resolve) => (answer = resolve)))
  await page.getByRole('button', { name: 'Aggiungi Paralume a coste' }).click()
  await page.getByRole('button', { name: 'Aggiungi Portapenne esagonale' }).click()
  answer()
  await expect(notice).toContainText(/Paralume a coste non è più in vendita\.[^]*Portapenne esagonale non è più in vendita\./)
  await page.getByRole('button', { name: 'Aggiungi Vaso a spirale' }).click()
  await expect(notice).toHaveCount(0)

  await page.goto('/?q=esagonale')
  await goneAtNextPress(page, ['portapenne-esagonale'])
  await page.getByRole('button', { name: 'Aggiungi Portapenne esagonale' }).click()
  await expect(notice).toBeVisible()
  await page.getByRole('searchbox').fill('vaso')
  await page.getByRole('button', { name: 'Cerca' }).click()
  await expect(page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })).toBeVisible()
  await expect(notice).toHaveCount(0)

  // A heart and an «Aggiungi», in either order, the second pressed before the answer to the first: both are named.
  for (const [first, second] of [
    ['Paralume a coste tra i preferiti', 'Aggiungi Portapenne esagonale'],
    ['Aggiungi Portapenne esagonale', 'Paralume a coste tra i preferiti'],
  ]) {
    await page.goto('/')
    await goneAtNextPress(page, ['paralume-a-coste', 'portapenne-esagonale'], new Promise<void>((resolve) => (answer = resolve)))
    await page.getByRole('button', { name: first, exact: true }).click()
    await page.getByRole('button', { name: second, exact: true }).click()
    answer()
    await expect(notice).toContainText('Paralume a coste non è più in vendita.')
    await expect(notice).toContainText('Portapenne esagonale non è più in vendita.')
  }
})

test('an empty number goes back to the saved copies', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  const copies = page.getByRole('textbox', { name: 'Copie di Trottola' })
  await copies.fill('')
  await copies.blur()
  await expect(copies).toHaveValue('1')
  // One and a half, with either sign: never fifteen (#284).
  for (const [text, number] of [['1.5', '2'], ['1,5', '2']] as const) {
    await copies.fill('1')
    await copies.press('Enter')
    await expect(page.getByRole('link', { name: 'Carrello 1', exact: true })).toBeVisible()
    await copies.fill(text)
    await copies.press('Enter')
    await expect(copies).toHaveValue(number)
    await expect(page.getByRole('link', { name: `Carrello ${number}`, exact: true })).toBeVisible()
  }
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
  let saved = 0
  page.on('requestfinished', (request) => void (request.method() === 'POST' && (saved += 1)))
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
  // Both answered: a reload before that would cut off the second save.
  await expect.poll(() => saved).toBe(2)
  await expect(copies).toHaveValue('1')
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.reload()
  await expect(copies).toHaveValue('1')
})
