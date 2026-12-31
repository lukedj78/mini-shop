import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { buy, price, register, setDiscount } from './helpers'

async function fillCart(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.getByRole('button', { name: 'Aggiungi Manopola zigrinata' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 2' })).toBeVisible()
}

const pay = (page: Page) => page.getByRole('button', { name: /^Paga / })

test('from the cart to the files, through sign-up and a declined card', async ({ page }) => {
  await fillCart(page)
  await page.getByRole('link', { name: 'Carrello 2' }).click()
  await page.getByRole('link', { name: 'Vai al pagamento' }).click()
  await expect(page).toHaveURL('/login?next=%2Fcheckout')
  await register(page, '/checkout')
  await expect(page.getByRole('heading', { name: 'Pagamento' })).toBeVisible()

  await pay(page).click()
  await expect(page.locator('[data-slot="field-error"]')).toHaveText('Scrivi il numero di una carta di prova.')
  await page.getByLabel('Numero della carta di prova').fill('5555 5555 5555 4444')
  await expect(page.locator('[data-slot="field-error"]')).toHaveText('Questa carta non è valida. Usa una delle due carte di prova.')

  await page.getByRole('button', { name: 'Usa la carta 4000 0000 0000 0002' }).click()
  await pay(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'La carta è stata rifiutata.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Carrello 2' })).toBeVisible()

  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await pay(page).dblclick()
  await expect(page.getByText('Pagamento riuscito. I file sono pronti da scaricare.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Carrello', exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Pagato' })).toContainText(price('1,00'))

  const heading = (await page.getByRole('heading', { level: 1 }).textContent()) ?? ''
  const number = heading.replace('Ordine ', '')
  const started = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Scarica il file di Trottola' }).click()
  const file = await started
  expect(file.suggestedFilename()).toBe(`${number}-trottola.txt`)
  const text = await readFile(await file.path(), 'utf8')
  expect(text).toContain('Progetto: Trottola')
  expect(text).toContain(`Ordine: ${number}`)
  expect(text).toContain('Copie consentite: 1')

  await page.getByRole('link', { name: 'Ricevuta' }).click()
  await expect(page.getByRole('heading', { name: `Ricevuta dell’ordine ${number}` })).toBeVisible()
  await expect(page.getByText('Pagato da Prova')).toBeVisible()
  await expect(page.getByText(/^Riferimento del pagamento: \d{4}$/)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Pagato' })).toContainText(price('1,00'))
  await page.getByRole('link', { name: 'Torna all’ordine' }).click()

  await page.getByRole('link', { name: 'Tutti gli ordini' }).click()
  await expect(page.getByRole('link', { name: /^Apri l’ordine/ })).toHaveCount(1)
})

test('a total that changed in another tab is shown before it is paid', async ({ page, context }) => {
  await register(page)
  await fillCart(page)
  await page.goto('/checkout')
  const other = await context.newPage()
  await other.goto('/')
  await other.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(other.getByRole('link', { name: 'Carrello 3' })).toBeVisible()

  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await pay(page).click()
  await expect(page.getByRole('alert').filter({ hasText: `Il totale è cambiato: ora è ${price('1,35')}.` })).toBeVisible()
  await expect(pay(page)).toHaveText(`Paga ${price('1,35')}`)
  await pay(page).click()
  await expect(page.getByRole('region', { name: 'Pagato' })).toContainText(price('1,35'))

  // The other tab still shows a cart that has been paid for.
  await other.goto('/checkout')
  await expect(other).toHaveURL('/cart')
  await expect(other.getByRole('heading', { name: 'Il carrello è vuoto' })).toBeVisible()
})

test('a discount that expires while paying stays after a declined card, and goes when the page is opened again', async ({ page }) => {
  setDiscount('FINESTRA', new Date(Date.now() + 60 * 60_000))
  await register(page)
  await fillCart(page)
  await page.goto('/cart')
  await page.getByRole('textbox', { name: 'Codice sconto' }).fill('finestra')
  await page.getByRole('button', { name: 'Applica' }).click()
  await expect(page.getByText(price('0,80'))).toBeVisible()
  await page.goto('/checkout')
  await expect(pay(page)).toHaveText(`Paga ${price('0,80')}`)

  setDiscount('FINESTRA', new Date(Date.now() - 1000))
  await page.getByRole('button', { name: 'Usa la carta 4000 0000 0000 0002' }).click()
  await pay(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'La carta è stata rifiutata.' })).toBeVisible()
  await expect(pay(page)).toHaveText(`Paga ${price('0,80')}`)

  const again = await page.context().newPage()
  await again.goto('/checkout')
  await expect(pay(again)).toHaveText(`Paga ${price('1,00')}`)

  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await pay(page).click()
  await expect(page.getByRole('region', { name: 'Pagato' })).toContainText(price('0,80'))
})

for (const { card, answer } of [
  { card: '4242 4242 4242 4242', answer: 'Pagamento riuscito. I file sono pronti da scaricare.' },
  { card: '4000 0000 0000 0002', answer: 'La carta è stata rifiutata.' },
]) {
  test(`the largest cart gets the answer of the card ${card}`, async ({ page }) => {
    await register(page)
    const add = page.getByRole('button', { name: /^Aggiungi / })
    const projects = 8
    await expect(add).toHaveCount(projects)
    for (let index = 0; index < projects; index++) {
      await add.nth(index).click()
      await expect(page.getByRole('link', { name: `Carrello ${index + 1}`, exact: true })).toBeVisible()
    }
    await page.goto('/cart')
    const copies = page.getByRole('textbox', { name: /^Copie di / })
    await expect(copies).toHaveCount(projects)
    for (let index = 0; index < projects; index++) {
      await copies.nth(index).fill('99')
      await copies.nth(index).press('Enter')
      // Saved: 98 copies more for every project done so far.
      await expect(page.getByRole('link', { name: `Carrello ${projects + 98 * (index + 1)}`, exact: true })).toBeVisible()
    }
    await page.goto('/checkout')
    await expect(pay(page)).toHaveText(`Paga ${price('1584,00')}`)
    await page.getByRole('button', { name: `Usa la carta ${card}` }).click()
    await pay(page).click()
    await expect(page.getByRole('main')).toContainText(answer)
  })
}

test('a payment page left open does not carry an expired discount into a new purchase', async ({ page, context }) => {
  const fill = async () => {
    await fillCart(page)
    await page.goto('/cart')
    await page.getByRole('textbox', { name: 'Codice sconto' }).fill('scheda')
    await page.getByRole('button', { name: 'Applica' }).click()
    await expect(page.getByText(price('0,80'))).toBeVisible()
  }
  setDiscount('SCHEDA', new Date(Date.now() + 60 * 60_000))
  await register(page)
  await fill()
  const left = await context.newPage()
  await left.goto('/checkout')
  await expect(pay(left)).toHaveText(`Paga ${price('0,80')}`)
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await pay(page).click()
  await expect(page.getByRole('region', { name: 'Pagato' })).toContainText(price('0,80'))

  await fill()
  setDiscount('SCHEDA', new Date(Date.now() - 1000))
  await left.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
  await pay(left).click()
  await expect(left.getByRole('main')).toContainText(`Il totale è cambiato: ora è ${price('1,00')}.`)
  await expect(pay(left)).toHaveText(`Paga ${price('1,00')}`)
})

test('a file asked for after the session ended goes through the sign-in and back to the order', async ({ page, context }) => {
  const email = await register(page)
  const number = buy(email, 'trottola')
  for (const name of ['Esporta in CSV', 'Scarica il file di Trottola']) {
    await page.goto(`/orders/${number}`)
    const cookies = await context.cookies()
    await context.clearCookies()
    await page.getByRole('link', { name }).click()
    await expect(page).toHaveURL(`/login?next=%2Forders%2F${number}`)
    await context.addCookies(cookies)
    await page.goto(`/orders/${number}`)
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name }).click()])
    expect(await file.failure()).toBeNull()
    await expect(page).toHaveURL(`/orders/${number}`)
  }
})

test('an order of someone else, and its files, look like they do not exist', async ({ page, request }) => {
  await register(page)
  // 1001 belongs to the demo account.
  for (const address of ['/orders/1001', '/orders/9999', '/orders/1001/receipt', '/en/orders/1001/receipt', '/orders/9999/receipt', '/orders/1001/sheet', '/en/orders/1001/sheet', '/orders/9999/sheet', '/orders/1001/files/razzo-da-scrivania', '/orders/9999/files/trottola']) {
    expect((await page.request.get(address)).status(), address).toBe(404)
  }
  // Signed out, every address goes to the sign-in, whether the order exists or not.
  for (const [address, next] of [['/orders/1001/files/razzo-da-scrivania', '/login?next=%2Forders%2F1001'], ['/orders/9999/files/trottola', '/login?next=%2Forders%2F9999'], ['/en/orders/1001/sheet', '/en/login?next=%2Forders%2F1001'], ['/en/orders/9999/sheet', '/en/login?next=%2Forders%2F9999']] as const) {
    const answer = await request.get(address, { maxRedirects: 0 })
    expect(answer.status(), address).toBe(307)
    expect(answer.headers()['location'], address).toMatch(new RegExp(`${next.replace('?', '\\?')}$`))
  }
  await page.goto('/orders')
  await expect(page.getByRole('heading', { name: 'Non hai ancora ordini' })).toBeVisible()
})
