import { expect, test, type Page } from '@playwright/test'
import { readCode } from './helpers'

test.use({ viewport: { width: 320, height: 640 } })

/** How many points of the page are off the right edge. */
const offScreen = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const LANGUAGES = [
  { path: '', name: 'Nome', send: 'Ricevi un codice', code: 'Codice', confirm: 'Conferma', skip: 'Non ora', add: 'Aggiungi Trottola', cart: 'Carrello 1', pay: /^Paga /, card: 'Usa la carta 4242 4242 4242 4242', receipt: 'Ricevuta', paidBy: 'Pagato da' },
  { path: '/en', name: 'Name', send: 'Get a code', code: 'Code', confirm: 'Confirm', skip: 'Not now', add: 'Add Spinning top', cart: 'Cart 1', pay: /^Pay /, card: 'Use the card 4242 4242 4242 4242', receipt: 'Receipt', paidBy: 'Paid by' },
]

// The test book, `telefono-piccolo`: nothing leaves the screen, whatever a person writes.
for (const t of LANGUAGES) {
  test(`a long word stays on a small phone: search, code and receipt, from ${t.path || '/'}`, async ({ page }) => {
    const word = 'x'.repeat(80)
    await page.goto(`${t.path}/?q=${word}`)
    await expect(page.getByRole('status').filter({ hasText: word })).toBeVisible()
    expect.soft(await offScreen(page), 'search').toBe(0)

    const buyer = 'Lunghissimo'.repeat(5)
    const email = `${buyer.toLowerCase()}-${crypto.randomUUID().slice(0, 8)}@example.com`
    await page.goto(`${t.path}/register?next=/`)
    await page.getByLabel(t.name).fill(buyer)
    await page.getByLabel('Email').fill(email)
    await page.getByRole('button', { name: t.send }).click()
    const code = await readCode(page)
    await expect(page.getByText(email).first()).toBeVisible()
    expect.soft(await offScreen(page), 'code').toBe(0)
    await page.getByRole('textbox', { name: t.code }).fill(code)
    await page.getByRole('button', { name: t.confirm }).click()
    await page.getByRole('link', { name: t.skip }).click()

    await page.getByRole('button', { name: t.add }).click()
    await expect(page.getByRole('link', { name: t.cart })).toBeVisible()
    await page.goto(`${t.path}/checkout`)
    await page.getByRole('button', { name: t.card }).click()
    await page.getByRole('button', { name: t.pay }).click()
    await page.getByRole('link', { name: t.receipt }).click()
    await expect(page.getByText(`${t.paidBy} ${buyer}`)).toBeVisible()
    expect.soft(await offScreen(page), 'receipt').toBe(0)
  })
}
