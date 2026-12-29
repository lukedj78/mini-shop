import { expect, test, type Page } from '@playwright/test'
import { fillCart } from './helpers'

/** Where the price and the Add button of each card are, on the page, for the cards beside the one named. */
const rowOf = (page: Page, id: string) =>
  page.locator(`li[id="${id}"]`).evaluate((card) => {
    const top = card.getBoundingClientRect().top
    const y = (element: Element) => Math.round(element.getBoundingClientRect().top + window.scrollY)
    return [...card.parentElement!.children]
      .filter((other) => other.getBoundingClientRect().top === top)
      .map((other) => `${other.id}: price ${y(other.querySelector('.tabular-nums')!)}, Add ${y(other.querySelector('.tabular-nums ~ button')!)}`)
  })

const CASES = [
  { path: '/', width: 1280, add: 'Aggiungi Trottola', added: 'Trottola è nel carrello.', full: 'Trottola è già a 99 copie' },
  { path: '/en', width: 390, add: 'Add Spinning top', added: 'Spinning top is in the cart.', full: 'Spinning top is already at 99 copies' },
  { path: '/favourites', width: 1280, add: 'Aggiungi Trottola', added: 'Trottola è nel carrello.', full: 'Trottola è già a 99 copie' },
]

// Issue #158: the notice of the 99 copies made its row taller, and the prices and buttons beside it went down.
for (const { path, width, add, added, full } of CASES) {
  test(`the notice of the maximum leaves prices and buttons of its row where they are, on ${path} at ${width}px`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'mini-shop-favourites', value: encodeURIComponent('trottola,vaso-a-spirale,torre-degli-scacchi'), url: baseURL! }])
    await page.setViewportSize({ width, height: 720 })
    await page.goto(path)
    const button = page.getByRole('button', { name: add })
    await button.click()
    await expect(page.getByRole('status')).toContainText(added)
    await fillCart(page)
    const before = await rowOf(page, 'trottola')
    expect(before.length, 'cards in the row').toBeGreaterThan(1)

    await button.click()
    const notice = page.getByRole('listitem').getByText(full)
    await expect(notice).toBeVisible()
    expect(await rowOf(page, 'trottola'), 'prices and buttons moved').toEqual(before)
    // The reason still reads by the button that was pressed, under it.
    const pressed = (await button.boundingBox())!
    const reason = (await notice.boundingBox())!
    expect(reason.y - (pressed.y + pressed.height)).toBeGreaterThan(0)
    expect(reason.y - (pressed.y + pressed.height)).toBeLessThan(40)
  })
}
