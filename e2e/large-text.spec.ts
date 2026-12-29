import { expect, test, type Page } from '@playwright/test'
import { fillCart, register } from './helpers'

test.use({ viewport: { width: 320, height: 640 } })

/** Opens a page with its root text at twice the size, and gives how many of its points are off the right edge. */
async function offScreenWithLargeText(page: Page, path?: string) {
  if (path) await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

const LANGUAGES = [
  { path: '', card: 'Usa la carta 4242 4242 4242 4242', pay: /^Paga /, receipt: 'Ricevuta' },
  { path: '/en', card: 'Use the card 4242 4242 4242 4242', pay: /^Pay /, receipt: 'Receipt' },
]

// The test book, `telefono-piccolo`: nothing leaves the screen. Here with the text twice as large.
for (const t of LANGUAGES) {
  test(`the payment, the order and the receipt stay on a small phone with large text, from ${t.path || '/'}`, async ({ page }) => {
    await register(page)
    await page.getByRole('button', { name: 'Aggiungi Portapenne esagonale' }).click()
    await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
    expect.soft(await offScreenWithLargeText(page, `${t.path}/checkout`), 'payment, one copy').toBe(0)

    // Longer amounts, in the summary.
    await fillCart(page)
    expect.soft(await offScreenWithLargeText(page, `${t.path}/checkout`), 'payment, 99 copies').toBe(0)

    await page.getByRole('button', { name: t.card }).click()
    await page.getByRole('button', { name: t.pay }).click()
    await expect(page).toHaveURL(/\/orders\/\d+/)
    expect.soft(await offScreenWithLargeText(page), 'order').toBe(0)
    await page.getByRole('link', { name: t.receipt }).click()
    await expect(page).toHaveURL(/\/receipt/)
    expect.soft(await offScreenWithLargeText(page), 'receipt').toBe(0)
  })
}
