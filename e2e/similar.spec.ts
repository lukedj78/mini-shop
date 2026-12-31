import { expect, test } from '@playwright/test'
import { buy, price, register } from './helpers'

test('a project shows those like it, and never twice the same one', async ({ page, browser, baseURL }) => {
  const similar = page.getByRole('list', { name: 'Progetti simili' })
  const names = similar.getByRole('heading', { level: 3 })
  await page.goto('/projects/vaso-a-spirale')
  await expect(names).toHaveText(['Paralume a coste', 'Razzo da scrivania', 'Portapenne esagonale'])
  // The name and the price: not why it is there.
  await expect(similar.getByRole('listitem').first()).toHaveText(`Paralume a coste${price('4,20')}`)

  // On a small phone with large text it all stays on the screen.
  await page.setViewportSize({ width: 320, height: 640 })
  for (const size of ['100%', '200%']) {
    await page.addStyleTag({ content: `html { font-size: ${size} }` })
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), size).toBe(0)
  }

  // Bought by three people who bought this one too, it moves to the other list.
  for (let person = 0; person < 3; person++) {
    const other = await browser.newPage({ baseURL })
    buy(await register(other), 'vaso-a-spirale', 'paralume-a-coste')
    await other.close()
  }
  await page.goto('/projects/vaso-a-spirale')
  await expect(page.getByRole('list', { name: 'Chi ha comprato questo ha comprato anche' }).getByRole('heading', { name: 'Paralume a coste' })).toBeVisible()
  await expect(names).toHaveText(['Razzo da scrivania', 'Portapenne esagonale'])

  // The assistant names it all the same: leaving it out would tell what others bought.
  await page.addStyleTag({ content: 'html { font-size: 100% }' })
  await page.setViewportSize({ width: 390, height: 844 })
  const panel = page.getByRole('dialog', { name: 'Assistente' })
  const ask = async (question: string) => {
    await page.getByLabel('La tua domanda').fill(question)
    await page.getByRole('button', { name: 'Invia' }).click()
  }
  await page.getByRole('button', { name: 'Assistente' }).click()
  await ask('Hai qualcosa di simile al Vaso a spirale?')
  await expect(panel.getByText('I più simili sono Paralume a coste, Razzo da scrivania e Portapenne esagonale.')).toBeVisible()
  await expect(panel.getByRole('link', { name: /di stampa/ })).toHaveText([/^Paralume a coste/, /^Razzo da scrivania/, /^Portapenne esagonale/])
  await expect(panel.getByText('io posso solo consigliare')).toBeVisible()
  await expect(panel).not.toContainText('comprato')
  await ask('E qualcosa di simile al vaso in meno di un’ora?')
  await expect(panel.getByText('Nessun progetto simile si stampa in 1 ora o meno.')).toBeVisible()
  await ask('Fammi vedere progetti simili')
  await expect(panel.getByText('A quale progetto deve somigliare?')).toBeVisible()
  await ask('Trottola')
  await expect(panel.getByText(/simil[ei] (è|sono) /)).toHaveCount(2)
  await panel.getByRole('link', { name: /^Paralume a coste/ }).press('Enter')
  await expect(page).toHaveURL('/projects/paralume-a-coste')
})

test('a similar project opens from the keyboard, in the language of the page', async ({ page }) => {
  await page.goto('/en/projects/ingranaggio-a-sedici-denti')
  await expect(page.getByRole('heading', { level: 2, name: 'Similar designs' })).toBeVisible()
  const cards = page.getByRole('list', { name: 'Similar designs' }).getByRole('link')
  await expect(cards).toHaveText(['Knurled knob'])
  await cards.press('Enter')
  await expect(page).toHaveURL('/en/projects/manopola-zigrinata')
  await expect(cards).toHaveText(['Sixteen-tooth gear'])
})
