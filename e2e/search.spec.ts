import { expect, test } from '@playwright/test'

test('finds a project by its name', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Cerca per nome' }).fill('TOR')
  await page.getByRole('button', { name: 'Cerca' }).click()
  await expect(page).toHaveURL(/\/\?q=TOR$/)
  await expect(page.getByText('Un progetto con «TOR» nel nome.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Torre degli scacchi'])
  await expect(page.getByRole('searchbox')).toHaveValue('TOR')

  await page.reload()
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Torre degli scacchi'])
  await page.getByRole('button', { name: 'Aggiungi Torre degli scacchi' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
})

test('says when no project has that name, and goes back to all of them', async ({ page }) => {
  await page.goto('/en?q=dragon')
  await expect(page.getByText('No design is called “dragon”.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(0)
  await page.getByRole('link', { name: 'See all designs' }).click()
  await expect(page.getByRole('heading', { name: 'Eight designs' })).toBeVisible()
})
