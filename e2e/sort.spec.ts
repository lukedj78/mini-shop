import { expect, test, type Page } from '@playwright/test'
import { register, review } from './helpers'

const SHOP = ['Vaso a spirale', 'Ingranaggio a sedici denti', 'Paralume a coste', 'Manopola zigrinata', 'Portapenne esagonale', 'Razzo da scrivania', 'Torre degli scacchi', 'Trottola']
const CHEAPEST = ['Trottola', 'Manopola zigrinata', 'Torre degli scacchi', 'Ingranaggio a sedici denti', 'Razzo da scrivania', 'Portapenne esagonale', 'Vaso a spirale', 'Paralume a coste']
const projects = (page: Page) => page.getByRole('heading', { level: 3 })
const sorts = (page: Page, name = 'Ordina per') => page.getByRole('navigation', { name })
const inUse = (page: Page, name?: string) => sorts(page, name).locator('[aria-current="true"]')

test('sorts by price from the keyboard, and stays after a reload and in the other language', async ({ page }) => {
  await page.goto('/')
  await expect(projects(page)).toHaveText(SHOP)
  await expect(inUse(page)).toHaveText(['Vetrina'])

  await sorts(page).getByRole('link', { name: 'Prezzo più basso' }).press('Enter')
  await expect(page).toHaveURL('/?sort=price-low')
  await expect(projects(page)).toHaveText(CHEAPEST)
  await expect(inUse(page)).toHaveText(['Prezzo più basso'])
  await expect(sorts(page).getByRole('link', { name: 'Prezzo più basso' })).toBeFocused()

  await sorts(page).getByRole('link', { name: 'Prezzo più alto' }).click()
  await expect(projects(page)).toHaveText(CHEAPEST.toReversed())
  await page.reload()
  await expect(projects(page)).toHaveText(CHEAPEST.toReversed())
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en?sort=price-high')
  await expect(projects(page).first()).toHaveText('Ribbed lampshade')
  await expect(inUse(page, 'Sort by')).toHaveText(['Highest price'])

  await sorts(page, 'Sort by').getByRole('link', { name: 'Featured' }).click()
  await expect(page).toHaveURL('/en')
  await expect(projects(page).first()).toHaveText('Spiral vase')
})

test('a search is sorted too, and the next one keeps the order', async ({ page }) => {
  const search = async (name: string) => {
    await page.getByRole('searchbox').fill(name)
    await page.getByRole('button', { name: 'Cerca' }).click()
  }
  await page.goto('/?q=or')
  await expect(projects(page)).toHaveText(['Portapenne esagonale', 'Torre degli scacchi'])
  await sorts(page).getByRole('link', { name: 'Prezzo più basso' }).click()
  await expect(page).toHaveURL('/?q=or&sort=price-low')
  await expect(projects(page)).toHaveText(['Torre degli scacchi', 'Portapenne esagonale'])

  await search('a spirale')
  await expect(projects(page)).toHaveText(['Vaso a spirale'])
  await expect(inUse(page)).toHaveText(['Prezzo più basso'])
  await search('drago')
  await expect(sorts(page)).toHaveCount(0)
  await page.getByRole('link', { name: 'Vedi tutti i progetti' }).click()
  await expect(projects(page)).toHaveText(CHEAPEST)
})

test('the highest vote comes first, and projects without reviews last', async ({ page }) => {
  const email = await register(page)
  review(email, 'trottola', 5)
  review(email, 'torre-degli-scacchi', 3)
  await page.goto('/?sort=rating')
  await expect(inUse(page)).toHaveText(['Voto più alto'])

  // Other tests publish reviews in the same shop meanwhile: what is checked is the order of the votes this page shows.
  const cards = await page.getByRole('main').getByRole('listitem').allTextContents()
  const votes = cards.map((text) => {
    const [, average = '0', count = '0'] = /(\d(?:,\d)?) · (\d+) recension/.exec(text) ?? []
    return { average: Number(average.replace(',', '.')), count: Number(count) }
  })
  expect(votes).toHaveLength(8)
  expect(votes.filter(({ count }) => count > 0).length).toBeGreaterThanOrEqual(2)
  expect(votes).toEqual(votes.toSorted((a, b) => b.average - a.average || b.count - a.count))
})

test('an order that does not exist is the shop’s own', async ({ page }) => {
  for (const address of ['/?sort=drago', '/?sort=rating&sort=price-low']) {
    expect((await page.goto(address))?.status()).toBe(200)
    await expect(projects(page)).toHaveText(SHOP)
    await expect(inUse(page)).toHaveText(['Vetrina'])
  }
})

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const address of ['/?q=or&sort=price-low', '/en?q=or&sort=price-low']) {
    test(`the orders stay on the screen with large text, from ${address}`, async ({ page }) => {
      await page.goto(address)
      await expect(projects(page)).toHaveCount(2)
      // These links' text is in px, so it is made twice as large by name.
      await page.addStyleTag({ content: 'html { font-size: 200% } [aria-labelledby="sort-label"] .caption-label { font-size: 30px }' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    })
  }
})
