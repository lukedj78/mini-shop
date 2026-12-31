import { expect, test } from '@playwright/test'
import { buy, price, register } from './helpers'

const GEAR = 'ingranaggio-a-sedici-denti'
const ROOK = 'torre-degli-scacchi'
// The tallest drawing.
const PENS = 'portapenne-esagonale'

test('a project suggests what three people bought with it, and not before', async ({ page, browser, baseURL }) => {
  const heading = page.getByRole('heading', { level: 2, name: 'Chi ha comprato questo ha comprato anche' })
  const gear = page.getByRole('listitem').filter({ hasText: 'Ingranaggio a sedici denti' })
  for (const person of [1, 2, 3]) {
    const other = await browser.newPage({ baseURL })
    const email = await register(other)
    await other.close()
    buy(email, ROOK)
    buy(email, GEAR, PENS)
    // A second order by the same person counts for nothing.
    if (person < 3) buy(email, ROOK, GEAR)
    await page.goto(`/projects/${ROOK}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(gear).toHaveCount(person < 3 ? 0 : 1)
  }
  await expect(heading).toBeVisible()
  // The name and the price: not how many people, nor who.
  await expect(gear).toHaveText(`Ingranaggio a sedici denti${price('1,35')}`)

  // Every drawing is whole on its plate, above the name.
  await expect(page.getByRole('listitem').filter({ hasText: 'Portapenne esagonale' })).toBeVisible()
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const past = await page.locator('li [data-surface="plate"] img').evaluateAll((images) => images.filter((image) => image.getBoundingClientRect().bottom > image.parentElement!.getBoundingClientRect().bottom).map((image) => image.getAttribute('src')))
    expect.soft(past, `window ${width}`).toEqual([])
  }

  // On a small phone with large text it all stays on the screen.
  await page.setViewportSize({ width: 320, height: 640 })
  for (const size of ['100%', '200%']) {
    await page.addStyleTag({ content: `html { font-size: ${size} }` })
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), size).toBe(0)
  }

  await gear.getByRole('link').press('Enter')
  await expect(page).toHaveURL(`/projects/${GEAR}`)
  await expect(page.getByRole('listitem').filter({ hasText: 'Torre degli scacchi' })).toHaveCount(1)
  await page.goto(`/en/projects/${GEAR}`)
  await expect(page.getByRole('heading', { level: 2, name: 'People who bought this also bought' })).toBeVisible()
  // The drawing opens it too.
  await page.getByRole('listitem').filter({ hasText: 'Chess rook' }).click({ position: { x: 20, y: 20 } })
  await expect(page).toHaveURL(`/en/projects/${ROOK}`)
})
