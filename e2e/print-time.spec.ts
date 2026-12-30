import { expect, test, type Page } from '@playwright/test'

const projects = (page: Page) => page.getByRole('heading', { level: 3 })
const times = (page: Page, name = 'Tempo di stampa') => page.getByRole('navigation', { name })
const inUse = (page: Page, name?: string) => times(page, name).locator('[aria-current="true"]')

test('filters by print time from the keyboard, and says how many are left', async ({ page }) => {
  await page.goto('/')
  await expect(inUse(page)).toHaveText(['Tutti'])
  for (const [name, address, title, count] of [
    ['Fino a 1 ora', '/?time=1h', 'Due progetti', 2],
    ['Fino a 3 ore', '/?time=3h', 'Cinque progetti', 5],
    ['Più di 3 ore', '/?time=over-3h', 'Tre progetti', 3],
    ['Tutti', '/', 'Otto progetti', 8],
  ] as const) {
    await times(page).getByRole('link', { name }).press('Enter')
    await expect(page).toHaveURL(address)
    await expect(projects(page)).toHaveCount(count)
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible()
    await expect(inUse(page)).toHaveText([name])
    await expect(times(page).getByRole('link', { name })).toBeFocused()
  }
})

test('print time, order and search add up, also after a reload and in the other language', async ({ page }) => {
  await page.goto('/')
  await times(page).getByRole('link', { name: 'Fino a 3 ore' }).click()
  await expect(projects(page)).toHaveCount(5)
  await page.getByRole('link', { name: 'Prezzo più basso' }).click()
  await expect(projects(page)).toHaveText(['Trottola', 'Manopola zigrinata', 'Torre degli scacchi', 'Ingranaggio a sedici denti', 'Portapenne esagonale'])

  await page.getByRole('searchbox').fill('tor')
  await page.getByRole('button', { name: 'Cerca' }).click()
  await expect(page).toHaveURL('/?q=tor&sort=price-low&time=3h')
  await expect(projects(page)).toHaveText(['Torre degli scacchi'])

  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en?q=tor&sort=price-low&time=3h')
  await page.reload()
  await expect(projects(page)).toHaveText(['Chess rook'])
  await expect(inUse(page, 'Print time')).toHaveText(['Up to 3 hours'])
  await expect(inUse(page, 'Sort by')).toHaveText(['Lowest price'])
})

test('no project in that time: says so, keeps the focus, and takes off only the time', async ({ page }) => {
  await page.goto('/?q=vaso&sort=price-low')
  const hour = times(page).getByRole('link', { name: 'Fino a 1 ora' })
  await hour.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: 'Nessun progetto con «vaso» nel nome si stampa in questo tempo.' })).toBeVisible()
  await expect(projects(page)).toHaveCount(0)
  await expect(hour).toBeFocused()
  await page.getByRole('link', { name: 'Vedi tutti i tempi di stampa' }).click()
  await expect(page).toHaveURL('/?q=vaso&sort=price-low')
  await expect(projects(page)).toHaveText(['Vaso a spirale'])
})

test('a time that does not exist shows every project', async ({ page }) => {
  for (const address of ['/?time=2h', '/?time=1h&time=3h']) {
    expect((await page.goto(address))?.status()).toBe(200)
    await expect(projects(page)).toHaveCount(8)
    await expect(inUse(page)).toHaveText(['Tutti'])
  }
})

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const address of ['/?time=1h', '/en?q=vaso&time=1h']) {
    test(`the print times stay on the screen with large text, from ${address}`, async ({ page }) => {
      await page.goto(address)
      await expect(page.locator('[aria-labelledby="time-label"]')).toBeVisible()
      // These links' text is in px, so it is made twice as large by name.
      await page.addStyleTag({ content: 'html { font-size: 200% } [aria-labelledby="sort-label"] .caption-label, [aria-labelledby="time-label"] .caption-label { font-size: 30px }' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    })
  }
})
