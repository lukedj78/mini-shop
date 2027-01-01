import { expect, test, type Page } from '@playwright/test'
import { buy, fillCart, register, setDiscount } from './helpers'

/** The browser's own setting (in Chrome: Appearance, Font size). A style added to the page doesn't stand for it. */
async function chooseFontSize(page: Page, size: number) {
  const browser = await page.context().newCDPSession(page)
  await browser.send('Page.enable')
  await browser.send('Page.setFontSizes', { fontSizes: { standard: size } })
}

/** The size of the running text and of the page's title, in points. */
async function textSizes(page: Page, path: string) {
  await page.goto(path)
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toBeVisible()
  const size = (element: Element) => parseFloat(getComputedStyle(element).fontSize)
  return [await page.locator('body').evaluate(size), await title.evaluate(size), await page.getByRole('banner').getByRole('link').first().evaluate(size)]
}

test('the text is as large as the reader chose in the browser', async ({ page }) => {
  const pages = ['/', '/cart', '/login']
  const medium = []
  for (const path of pages) medium.push(await textSizes(page, path))
  await chooseFontSize(page, 24)
  for (const [index, path] of pages.entries()) {
    expect(await textSizes(page, path), `text that follows the browser's size on ${path}`).toEqual(medium[index]!.map((size) => size * 1.5))
  }
})

/** What has left the screen of a phone, or the button around it: an empty list when nothing has. */
const gone = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const found = document.documentElement.scrollWidth > width ? [`the page, by ${document.documentElement.scrollWidth - width}`] : []
    for (const button of document.querySelectorAll('.c-button')) {
      const box = button.getBoundingClientRect()
      if (!box.width || button.closest('.sr-only')) continue
      const words = document.createRange()
      words.selectNodeContents(button)
      const out = [...words.getClientRects()].some((word) => word.width > 1 && (word.left < box.left - 1 || word.right > box.right + 1))
      if (out || box.left < 0 || box.right > width) found.push(button.textContent!)
    }
    return found
  })

// The test book, `telefono-piccolo`: nothing leaves the screen and every button can be read. Here with "very large"
// text chosen in the browser, and with twice the usual size.
for (const size of [24, 32]) {
  for (const t of [
    {
      path: '', add: /^Aggiungi /, card: 'Usa la carta 4242 4242 4242 4242', pay: /^Paga /, receipt: 'Ricevuta', code: 'Codice sconto', apply: 'Applica',
      applied: 'Codice SCONTOGRANDE applicato', assistant: 'Assistente', stars: '3 stelle', publish: 'Pubblica', edit: 'Modifica', passkey: 'Entra con una passkey',
    },
    {
      path: '/en', add: /^Add /, card: 'Use the card 4242 4242 4242 4242', pay: /^Pay /, receipt: 'Receipt', code: 'Discount code', apply: 'Apply',
      applied: 'Code SCONTOGRANDE applied', assistant: 'Assistant', stars: '3 stars', publish: 'Publish', edit: 'Edit', passkey: 'Sign in with a passkey',
    },
  ]) {
    test(`with the browser's text at ${size} nothing leaves a small phone, from ${t.path || '/'}`, async ({ page }) => {
      await register(page)
      await page.setViewportSize({ width: 320, height: 640 })
      await chooseFontSize(page, size)
      const stays = async (name: string) => expect.soft(await gone(page), name).toEqual([])
      const open = async (path: string) => {
        await page.goto(`${t.path}${path}` || '/')
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await stays(path || '/')
      }

      for (const path of ['/cart', '/favourites', '/orders', '/nope']) await open(path)

      await open('')
      const add = page.getByRole('button', { name: t.add })
      await expect(add).toHaveCount(8)
      for (const [index, button] of (await add.all()).entries()) {
        await button.click()
        await expect(page.getByRole('link', { name: new RegExp(` ${index + 1}$`) })).toBeVisible()
      }
      await fillCart(page)
      for (const path of ['', '/?q=a', '/favourites', '/passkey']) await open(path)

      await open('/cart')
      setDiscount('SCONTOGRANDE', new Date(Date.now() + 3_600_000))
      await page.getByLabel(t.code).fill('SCONTOGRANDE')
      await page.getByRole('button', { name: t.apply }).click()
      await expect(page.getByText(t.applied)).toBeVisible()
      await stays('cart with a discount')

      await open('/checkout')
      await page.getByRole('button', { name: t.card }).click()
      await page.getByRole('button', { name: t.pay }).click()
      await expect(page).toHaveURL(/\/orders\/\d+/)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await stays('order')
      await page.getByRole('link', { name: t.receipt }).click()
      await expect(page).toHaveURL(/\/receipt/)
      await stays('receipt')
      await open('/orders')
      await open('/orders/files')

      // The longest single words among the names of the projects.
      for (const id of ['ingranaggio-a-sedici-denti', 'portapenne-esagonale']) await open(`/projects/${id}`)
      await page.getByRole('radio', { name: t.stars }).click()
      await page.getByRole('button', { name: t.publish }).click()
      await expect(page.getByRole('button', { name: t.edit })).toBeVisible()
      await stays('a published review')

      await page.getByRole('button', { name: t.assistant, exact: true }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      // The panel slides in: it is measured where it stops.
      await expect.poll(() => gone(page), { message: 'the assistant' }).toEqual([])

      // Signing in and registering are for someone who has no session.
      await page.context().clearCookies()
      for (const path of ['/favourites', '/projects/paralume-a-coste', '/register', '/login']) await open(path)
      await expect(page.getByRole('button', { name: t.passkey })).toBeVisible()
    })
  }
}

/** The words of the shop's own titles that go on to another line, which a reader sees cut in two. A reviewer's name can be any length. */
const cutWords = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('h1, h2, h3:not([aria-labelledby="recensioni"] *)')].flatMap((title) => {
      const texts = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
      const cut: string[] = []
      while (texts.nextNode()) {
        for (const { 0: word, index } of texts.currentNode.textContent!.matchAll(/[^\s-]+/g)) {
          const range = document.createRange()
          range.setStart(texts.currentNode, index)
          range.setEnd(texts.currentNode, index + word.length)
          if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) cut.push(word)
        }
      }
      return cut
    }),
  )

for (const path of ['', '/en']) {
  test(`with the text twice as large the titles of a small phone keep their words whole, from ${path || '/'}`, async ({ page }) => {
    const email = await register(page)
    const number = buy(email, 'trottola')
    await chooseFontSize(page, 32)
    const check = async (where: string) => {
      await page.goto(`${path}${where}` || '/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page).toHaveURL(`${path}${where}` || '/')
      expect.soft(await cutWords(page), where || '/').toEqual([])
    }
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 640 })
      for (const where of ['', '/cart', '/favourites', '/orders', '/orders/files', `/orders/${number}`, `/orders/${number}/receipt`, '/projects/trottola', '/nope']) await check(where)
    }
    await page.goto(path || '/')
    await page.getByRole('button', { name: /^(Aggiungi|Add) / }).first().click()
    await expect(page.getByRole('link', { name: / 1$/ })).toBeVisible()
    await page.setViewportSize({ width: 320, height: 640 })
    for (const where of ['/checkout', '/cart']) await check(where)
    await page.context().clearCookies()
    for (const where of ['/login', '/register']) await check(where)
  })
}

test('with the text twice as large the conversation keeps half of a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await chooseFontSize(page, 32)
  await page.goto('/')
  await page.getByRole('button', { name: 'Assistente', exact: true }).click()
  const panel = page.getByRole('dialog')
  const conversation = panel.locator('[aria-live="polite"]')
  await expect.poll(() => conversation.evaluate((element) => element.clientHeight)).toBeGreaterThanOrEqual(300)
  // The notice is still there, once, and what is written can be read whole.
  const notice = panel.getByText('Risponde un programma').filter({ visible: true })
  await expect(notice).toHaveCount(1)
  await expect(notice).toBeInViewport({ ratio: 1 })
  await panel.getByLabel('La tua domanda').fill('Quanto costa la trottola?')
  await panel.getByRole('button', { name: 'Invia' }).click()
  await expect(panel.getByRole('link', { name: /Trottola/ }).first()).toBeInViewport()
  // The project's card: its words are whole and inside it.
  const outside = () =>
    panel.getByRole('link', { name: /Trottola/ }).first().evaluate((card) => {
      const words = document.createRange()
      words.selectNodeContents(card)
      return [...words.getClientRects()].some(({ right }) => right > card.getBoundingClientRect().right)
    })
  expect(await outside()).toBe(false)
  await panel.getByLabel('La tua domanda').fill('Quanto costa l’ingranaggio?')
  await panel.getByRole('button', { name: 'Invia' }).click()
  const caption = panel.getByRole('link', { name: /Ingranaggio/ }).getByText('di stampa')
  await expect(caption).toBeVisible()
  // On one line: "1 h 10 min di stampa".
  expect(await caption.evaluate((text) => text.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight))).toBeLessThan(1.5)
  await expect(panel.getByRole('button', { name: 'Invia' })).toBeInViewport()
})

// DESIGN.md: on a phone the large title is at most 21% of the width, however large the text, and never under its 50px.
test('a very large title stops at its share of a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  /** The page's title, and a line set with the theme's `display` style, which clamps the size once more. */
  const titles = () =>
    page.evaluate(() => {
      const line = document.body.appendChild(document.createElement('p'))
      line.className = 'display'
      const sizes = [document.querySelector('h1')!, line].map((element) => parseFloat(getComputedStyle(element).fontSize))
      line.remove()
      return sizes
    })
  expect(await titles()).toEqual([50, 48])
  for (const size of [24, 32]) {
    await chooseFontSize(page, size)
    expect(await titles(), `titles at most 21% of the width, with the browser's text at ${size}`).toEqual([67.2, 67.2])
  }
  // Narrower than any phone, with the text never changed: the title is the one it has always been.
  await chooseFontSize(page, 16)
  await page.setViewportSize({ width: 200, height: 640 })
  expect(await titles()).toEqual([50, 48])
})

// A button that sends one field starts where the field's box starts, however many lines the label above the box takes
// and whatever is written under it.
for (const width of [320, 1280]) {
  test(`the button beside a field is level with it, at ${width}`, async ({ page }) => {
    await register(page)
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.getByRole('button', { name: /^Aggiungi / }).first().click()
    await expect(page.getByRole('link', { name: / 1$/ })).toBeVisible()

    /** How far the button's top is from the top of the box beside it, in points: both read in the same instant. */
    const apart = async (label: string, button: string) => {
      const box = await page.getByLabel(label).elementHandle()
      return page.getByRole('button', { name: button, exact: true }).evaluate((beside, field) => Math.round(Math.abs(beside.getBoundingClientRect().top - field!.getBoundingClientRect().top)), box)
    }
    /** Asked again until it holds: what has just appeared is still settling into place. */
    const level = (label: string, button: string, when: string) => expect.poll(() => apart(label, button), { message: when }).toBe(0)
    // The message under the field, not the copy of it that is read out to screen readers.
    const error = (words: string) => page.locator('[data-slot="field-error"]').filter({ hasText: words })

    for (const size of [16, 24, 32]) {
      await chooseFontSize(page, size)

      await page.goto('/cart')
      await expect(page.getByLabel('Codice sconto')).toBeVisible()
      await level('Codice sconto', 'Applica', `the discount code, at ${size}`)
      await page.getByLabel('Codice sconto').fill('NESSUNO')
      await page.getByRole('button', { name: 'Applica' }).click()
      await expect(error('Questo codice non esiste.')).toBeVisible()
      await level('Codice sconto', 'Applica', `the discount code with an error, at ${size}`)

      await page.getByRole('button', { name: 'Assistente', exact: true }).click()
      await expect(page.getByLabel('La tua domanda')).toBeVisible()
      await level('La tua domanda', 'Invia', `the question, at ${size}`)
      await page.getByRole('button', { name: 'Invia', exact: true }).click()
      await expect(error('Scrivi una domanda.')).toBeVisible()
      await level('La tua domanda', 'Invia', `the question with an error, at ${size}`)
    }
  })
}
