import { expect, test, type Page } from '@playwright/test'
import { register } from './helpers'

const UPDATED = 'Il negozio è stato aggiornato mentre questa pagina era aperta. Ricaricala per continuare.'
const notice = (page: Page) => page.getByRole('main').getByText(UPDATED)
const reload = (page: Page) => page.getByRole('main').getByRole('button', { name: 'Ricarica la pagina' })

/** An open page after an update: it asks for actions by the names of the build before, which this server doesn't know. */
const update = (page: Page) =>
  page.route('**/*', (route) => {
    const headers = route.request().headers()
    return 'next-action' in headers ? route.continue({ headers: { ...headers, 'next-action': '0'.repeat(42) } }) : route.fallback()
  })

test('a button says that the shop was updated, and after loading the page again it works', async ({ page }) => {
  await page.goto('/')
  await update(page)
  const add = page.getByRole('button', { name: 'Aggiungi Vaso a spirale' })
  await add.click()
  await expect(notice(page)).toBeInViewport()
  await expect(page.getByRole('status').filter({ hasText: UPDATED })).toHaveCount(1)
  await expect(page.getByText('Controlla la connessione')).toHaveCount(0)
  // Another press changes nothing, and the way out stays.
  await add.click()
  await expect(reload(page)).toBeInViewport()

  await page.unrouteAll()
  await reload(page).click()
  await expect(notice(page)).toHaveCount(0)
  await add.click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
})

test('a form and another code say it too', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('ada@example.com')
  await update(page)
  await page.getByLabel('Email').press('Enter')
  await expect(notice(page)).toBeVisible()
  await expect(page.getByText('niente viene fatto due volte')).toHaveCount(0)
  // What was written is still there to be copied.
  await expect(page.getByLabel('Email')).toHaveValue('ada@example.com')

  await page.unrouteAll()
  await page.goto('/register')
  await page.getByLabel('Nome').fill('Ada')
  await page.getByLabel('Email').fill('ada.nuova@example.com')
  await page.getByLabel('Email').press('Enter')
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()
  await update(page)
  await page.getByRole('button', { name: 'Invia un altro codice' }).click()
  await expect(notice(page)).toBeVisible()
  await expect(page.getByText('niente viene fatto due volte')).toHaveCount(0)
})

test('the assistant says it in its panel', async ({ page }) => {
  await page.goto('/')
  await update(page)
  await page.getByRole('button', { name: 'Assistente' }).click()
  const panel = page.getByRole('dialog')
  await panel.getByRole('textbox').fill('Quanto costa il vaso?')
  await panel.getByRole('textbox').press('Enter')
  await expect(panel.getByRole('alert')).toContainText(UPDATED)
  await expect(panel.getByText('Il resto del negozio funziona')).toHaveCount(0)
  await page.unrouteAll()
  await panel.getByRole('button', { name: 'Ricarica la pagina' }).click()
  await expect(panel).toHaveCount(0)
})

test('coming back to a page that was left open says it before anything is pressed', async ({ page }) => {
  await register(page)
  await page.goto('/')
  await update(page)
  // The page listens only once it has woken up, and nothing on it says when.
  await expect(async () => {
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(notice(page)).toBeVisible({ timeout: 1000 })
  }).toPass()
})
