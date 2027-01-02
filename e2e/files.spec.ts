import { expect, test } from '@playwright/test'
import { buy, register } from './helpers'

const ROCKET = 'razzo-da-scrivania'

for (const t of [
  { path: '', title: 'I miei file', order: 'Ordine', all: 'Tutti gli ordini', both: '2 copie in 2 ordini', one: '1 copia', download: 'Scarica il file di', fileOf: 'File dell’ordine', empty: 'Non hai ancora file', catalogue: 'Vai al catalogo' },
  { path: '/en', title: 'My files', order: 'Order', all: 'All orders', both: '2 copies in 2 orders', one: '1 copy', download: 'Download the file of', fileOf: 'File from order', empty: 'You have no files yet', catalogue: 'Go to the catalogue' },
]) {
  test(`the files of every project bought are in one page, from ${t.path || '/'}`, async ({ page, browser }) => {
    const email = await register(page)
    await page.goto(`${t.path}/orders/files`)
    await expect(page.getByRole('heading', { level: 1, name: t.empty })).toBeVisible()
    await page.getByRole('link', { name: t.catalogue }).click()
    await expect(page).toHaveURL(t.path || '/')

    const older = buy(email, ROCKET, 'trottola')
    // The shop has never had this one: it is as a project that is no longer on sale.
    const newer = buy(email, 'progetto-tolto', ROCKET)

    // From the orders, by keyboard alone.
    await page.goto(`${t.path}/orders`)
    await page.getByRole('link', { name: t.title }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${t.path}/orders/files`)
    await expect(page.getByRole('heading', { level: 1, name: t.title })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['progetto-tolto', ROCKET, 'trottola'])

    const project = (name: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 2, name }) })
    const rocket = project(ROCKET)
    await expect(rocket.getByText(t.both)).toBeVisible()
    await expect(rocket.getByText(`${t.fileOf} ${newer}, ${t.one}`)).toBeVisible()
    await expect(rocket.getByRole('link', { name: new RegExp(`^${t.order} `) })).toHaveText([`${t.order} ${newer}`, `${t.order} ${older}`])
    await expect(project('trottola').getByText(t.one, { exact: true })).toBeVisible()
    await expect(project('trottola').getByText(t.fileOf)).toHaveCount(0)

    // The file is the newest order's, also for what is no longer on sale.
    for (const name of [ROCKET, 'progetto-tolto']) {
      const link = project(name).getByRole('link', { name: `${t.download} ${name}` })
      await link.focus()
      const download = page.waitForEvent('download')
      await page.keyboard.press('Enter')
      expect((await download).url()).toMatch(new RegExp(`/orders/${newer}/files/${name}$`))
      expect(await (await page.request.get((await link.getAttribute('href'))!)).text()).toContain(String(newer))
    }

    await rocket.getByRole('link', { name: `${t.order} ${older}` }).click()
    await expect(page).toHaveURL(`${t.path}/orders/${older}`)

    // Nobody else sees them, in the page or at the address of the file.
    const other = await browser.newPage()
    await register(other)
    await other.goto(`${t.path}/orders/files`)
    await expect(other.getByRole('heading', { level: 1, name: t.empty })).toBeVisible()
    expect((await other.request.get(`${t.path}/orders/${newer}/files/${ROCKET}`)).status()).toBe(404)
    await other.close()
  })
}

test('whoever has not signed in goes through the sign-in and comes back to the files', async ({ page }) => {
  for (const path of ['', '/en']) {
    await page.goto(`${path}/orders/files`)
    await expect(page).toHaveURL(`${path}/login?next=%2Forders%2Ffiles`)
  }
  await register(page, '/orders/files')
  await expect(page.getByRole('heading', { level: 1, name: 'Non hai ancora file' })).toBeVisible()
})
