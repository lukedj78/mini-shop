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

// A plate is a fixed height and its column is not: each drawing has to fit it, whatever the column and the browser's text size.
for (const [where, path, plate] of [
  ['the catalogue', '/', 'li [data-surface="plate"]'],
  ['a project’s page', '/projects/vaso-a-spirale', 'main [data-surface="plate"]'],
] as const) {
  test(`every drawing of ${where} is whole and in the middle of its plate`, async ({ page }) => {
    const browserText = await page.context().newCDPSession(page)
    await browserText.send('Page.enable')
    for (const size of [16, 24]) {
      await browserText.send('Page.setFontSizes', { fontSizes: { standard: size } })
      for (const width of [640, 767, 768, 1023, 1280]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(path)
        const drawings = page.locator(`${plate} img`)
        // Not a count: other tests take projects off sale for a moment, in the same shop.
        await expect(drawings.first()).toBeVisible()
        const wrong = await drawings.evaluateAll(async (images: HTMLImageElement[]) => {
          for (const image of images) image.loading = 'eager'
          await Promise.all(images.map((image) => image.decode()))
          return images.flatMap((image) => {
            // What is painted: the file's own shape, contained in the image's box.
            const box = image.getBoundingClientRect()
            const plate = image.parentElement!.getBoundingClientRect()
            const height = image.naturalHeight * Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
            const past = Math.round(box.top + (box.height + height) / 2 - plate.bottom)
            const low = Math.round(box.top + box.height / 2 - (plate.top + plate.height / 2))
            const name = image.getAttribute('src')
            return [...(past > 0 ? [`${name} is cut by ${past}`] : []), ...(low !== 0 ? [`${name} is ${low} below the middle`] : [])]
          })
        })
        expect.soft(wrong, `text ${size}, window ${width}`).toEqual([])
      }
    }
  })
}
