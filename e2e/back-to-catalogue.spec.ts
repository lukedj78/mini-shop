import { expect, test, type Page } from '@playwright/test'

const back = (page: Page) => page.getByRole('link', { name: 'Torna al catalogo' })
const projects = (page: Page) => page.getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Aggiungi / }) })
const open = (page: Page, name: string) => page.getByRole('heading', { name, level: 3 }).getByRole('link').click()

test('from a project one goes back to the print time, the order and the search left behind', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Fino a 3 ore' }).click()
  await expect(projects(page)).toHaveCount(5)
  await page.getByRole('link', { name: 'Prezzo più basso' }).click()
  await expect(page).toHaveURL('/?sort=price-low&time=3h')
  await open(page, 'Portapenne esagonale')
  await expect(page).toHaveURL('/projects/portapenne-esagonale')
  await back(page).click()
  await expect(page).toHaveURL('/?sort=price-low&time=3h#portapenne-esagonale')
  await expect(projects(page)).toHaveCount(5)
  await expect(page.locator('#portapenne-esagonale')).toBeInViewport()

  await page.getByRole('searchbox').fill('tor')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/?q=tor&sort=price-low&time=3h')
  await open(page, 'Torre degli scacchi')
  await back(page).click()
  await expect(page).toHaveURL('/?q=tor&sort=price-low&time=3h#torre-degli-scacchi')

  // The whole catalogue is a choice too: an older one does not come back.
  await page.goto('/')
  await open(page, 'Trottola')
  await back(page).click()
  await expect(page).toHaveURL('/#trottola')
})

test('the way back holds from one project to another, after a reload and in the other language', async ({ page }) => {
  await page.goto('/?time=over-3h')
  await open(page, 'Vaso a spirale')
  await page.getByRole('list', { name: 'Progetti simili' }).getByRole('link', { name: 'Portapenne esagonale' }).click()
  await expect(page).toHaveURL('/projects/portapenne-esagonale')
  await page.reload()
  await page.getByRole('link', { name: 'English' }).click()
  await page.getByRole('link', { name: 'Back to the catalogue' }).press('Enter')
  await expect(page).toHaveURL('/en?time=over-3h#portapenne-esagonale')
})

test('who has not seen the catalogue in this tab goes back to all of it', async ({ page, context }) => {
  await page.goto('/?time=1h')
  const shared = await context.newPage()
  await shared.goto('/projects/trottola')
  await expect(back(shared)).toHaveAttribute('href', '/#trottola')
  await back(shared).click()
  await expect(projects(shared)).toHaveCount(8)
})

test('a browser that keeps nothing goes back to all of it', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get: () => { throw new DOMException('no', 'SecurityError') } }))
  await page.goto('/?time=1h')
  await open(page, 'Trottola')
  await back(page).click()
  await expect(page).toHaveURL('/#trottola')
})
