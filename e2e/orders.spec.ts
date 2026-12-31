import { expect, test, type Page } from '@playwright/test'
import { addOrders, readCode, register } from './helpers'

const numbers = async (page: Page) =>
  (await page.getByRole('heading', { level: 2, name: /^(Ordine|Order) \d+$/ }).allTextContents()).map((title) => Number(title.replace(/\D/g, '')))

for (const { prefix, pages, open } of [
  { prefix: '', pages: 'Pagine degli ordini', open: 'Pagina' },
  { prefix: '/en', pages: 'Pages of orders', open: 'Page' },
]) {
  test(`many orders come fifty at a time, from the newest, at ${prefix || '/'}`, async ({ page, browser }) => {
    const email = await register(page)
    const mine = addOrders(email, 120)
    addOrders(await register(await browser.newPage()), 3)
    await page.goto(`${prefix}/orders`)
    const orders = page.getByRole('link', { name: /^(Apri l’ordine|Open order)/ })
    await expect(orders).toHaveCount(50)
    expect(await numbers(page)).toEqual(mine.slice(0, 50))

    // By keyboard alone.
    const links = page.getByRole('navigation', { name: pages })
    await expect(links.getByRole('link', { name: `${open} 1`, exact: true })).toHaveAttribute('aria-current', 'page')
    await links.getByRole('link', { name: `${open} 1`, exact: true }).focus()
    await page.keyboard.press('Tab')
    await expect(links.getByRole('link', { name: `${open} 2`, exact: true })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${prefix}/orders?page=2`)
    await expect(links.getByRole('link', { name: `${open} 2`, exact: true })).toHaveAttribute('aria-current', 'page')
    expect(await numbers(page)).toEqual(mine.slice(50, 100))
    await links.getByRole('link', { name: `${open} 3`, exact: true }).click()
    await expect(orders).toHaveCount(20)
    expect(await numbers(page)).toEqual(mine.slice(100))

    // An address that names no page.
    for (const [asked, shown] of [['', '1'], ['0', '1'], ['-1', '1'], ['due', '1'], ['1.5', '1'], ['2&page=3', '1'], ['4', '3'], ['99999999999999999999', '3']] as const) {
      await page.goto(`${prefix}/orders?page=${asked}`)
      await expect(links.locator('[aria-current=page]'), asked).toHaveAccessibleName(`${open} ${shown}`)
      expect(await numbers(page), asked).toEqual(mine.slice((Number(shown) - 1) * 50, Number(shown) * 50))
    }
  })
}

test('fifty orders fit in one page, with no links to others', async ({ page }) => {
  const mine = addOrders(await register(page), 50)
  await page.goto('/orders')
  expect(await numbers(page)).toEqual(mine)
  await expect(page.getByRole('navigation', { name: 'Pagine degli ordini' })).toHaveCount(0)
})

for (const { prefix, send, code, enter, later, pages } of [
  { prefix: '', send: 'Ricevi un codice', code: 'Codice', enter: 'Entra', later: 'Non ora', pages: 'Pagine degli ordini' },
  { prefix: '/en', send: 'Get a code', code: 'Code', enter: 'Sign in', later: 'Not now', pages: 'Pages of orders' },
]) {
  test(`signing in goes back to the page of the orders that was asked for, at ${prefix || '/'}`, async ({ page, browser }) => {
    const email = await register(page)
    const mine = addOrders(email, 120)
    const signIn = async (asked: string) => {
      const visitor = await (await browser.newContext()).newPage()
      await visitor.goto(`${prefix}/orders${asked}`)
      await visitor.getByLabel('Email').fill(email)
      await visitor.getByRole('button', { name: send }).click()
      await visitor.getByRole('textbox', { name: code }).fill(await readCode(visitor))
      await visitor.getByRole('button', { name: enter, exact: true }).click()
      await visitor.getByRole('link', { name: later }).click()
      await expect(visitor.getByRole('navigation', { name: pages })).toBeVisible()
      return visitor
    }

    const third = await signIn('?page=3')
    await expect(third).toHaveURL(`${prefix}/orders?page=3`)
    expect(await numbers(third)).toEqual(mine.slice(100))

    // What names no page is the list from the start, and nothing else of the address is kept.
    for (const asked of ['?page=due', '?page=2&page=3', '?next=https://example.org']) {
      const first = await signIn(asked)
      await expect(first, asked).toHaveURL(`${prefix}/orders`)
      expect(await numbers(first), asked).toEqual(mine.slice(0, 50))
    }
  })
}

for (const { prefix, add, later, pages } of [
  { prefix: '', add: 'Crea una passkey', later: 'Non ora', pages: 'Pagine degli ordini' },
  { prefix: '/en', add: 'Create a passkey', later: 'Not now', pages: 'Pages of orders' },
]) {
  test(`the passkey goes back to the page of the orders it was asked from, at ${prefix || '/'}`, async ({ page, context }) => {
    const devtools = await context.newCDPSession(page)
    await devtools.send('WebAuthn.enable')
    await devtools.send('WebAuthn.addVirtualAuthenticator', {
      options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
    })
    const mine = addOrders(await register(page), 120)
    const leave = async (asked: string, by: 'later' | 'create') => {
      await page.goto(`${prefix}/orders${asked}`)
      await page.getByRole('link', { name: add }).click()
      // The same words name the button of the page of the passkey.
      if (by === 'create') await page.getByRole('button', { name: add }).click()
      else await page.getByRole('link', { name: later }).click()
      await expect(page.getByRole('navigation', { name: pages })).toBeVisible()
    }

    for (const by of ['later', 'create'] as const) {
      await leave('?page=3', by)
      await expect(page, by).toHaveURL(`${prefix}/orders?page=3`)
      expect(await numbers(page), by).toEqual(mine.slice(100))
    }
    // What names no page is the list from the start.
    for (const asked of ['', '?page=due', '?page=2&page=3']) {
      await leave(asked, 'later')
      await expect(page, asked).toHaveURL(`${prefix}/orders`)
    }
  })
}
