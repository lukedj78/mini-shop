import { expect, test, type Page } from '@playwright/test'
import { browserAgent, question } from './browser-agent'
import { buy, readCode, register, reviewsOf } from './helpers'

// The shop of the run is the same for every test: each has a project of its own, so the averages are its own too.
const pageOf = (id: string) => `/projects/${id}#recensioni`
const mine = (page: Page) => page.getByRole('region', { name: 'La tua recensione' })

async function publish(page: Page, stars: number, comment = '') {
  await page.getByRole('radio', { name: stars === 1 ? '1 stella' : `${stars} stelle` }).click()
  await page.getByLabel('Commento, se vuoi').fill(comment)
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(mine(page).getByRole('button', { name: 'Modifica' })).toBeFocused()
}

test('who bought a project signs in from its reviews, and what they write is there for everyone', async ({ page, browser }) => {
  const id = 'paralume-a-coste'
  const email = await register(page)
  buy(email, id)
  await page.context().clearCookies()

  await page.goto('/?q=paralume')
  await expect(page.getByRole('link', { name: /Voto medio/ })).toHaveCount(0)
  await page.goto(pageOf(id))
  await expect(page.getByText('Ancora nessuna recensione.')).toBeVisible()
  await page.getByRole('region', { name: 'Hai comprato questo progetto?' }).getByRole('link', { name: 'Entra' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await page.getByRole('textbox', { name: 'Codice' }).fill(await readCode(page))
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(pageOf(id))

  // Nothing goes out until the vote is there and the comment is short enough.
  const vote = page.getByRole('radiogroup', { name: 'Voto' })
  const comment = page.getByLabel('Commento, se vuoi')
  await comment.fill('x'.repeat(501))
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(vote).toHaveAttribute('aria-invalid', 'true')
  await expect(mine(page).getByText('Scegli da 1 a 5 stelle.')).toBeVisible()
  await expect(mine(page).getByText('Scrivi al massimo 500 caratteri: ora sono 501.')).toBeVisible()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(comment).toBeFocused()
  expect(reviewsOf(email)).toEqual([])

  await publish(page, 4, 'Luce calda.\nStampato in un pomeriggio.')
  await expect(page.getByRole('status').filter({ hasText: 'La recensione è pubblicata.' })).toBeAttached()

  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto(pageOf(id))
  const review = visitor.getByRole('list', { name: 'Recensioni' }).getByRole('listitem')
  await expect(review).toHaveCount(1)
  await expect(review).toContainText('Luce calda.')
  await expect(review.getByRole('heading', { name: 'Prova' })).toBeVisible()
  await expect(review.getByRole('img', { name: '4 su 5' })).toBeVisible()
  await expect(review.getByText(new Intl.DateTimeFormat('it', { dateStyle: 'long', timeZone: 'Europe/Rome' }).format(new Date()))).toBeVisible()

  // The average, wherever the project is shown.
  const score = visitor.getByRole('link', { name: 'Voto medio 4 · 1 recensione di Paralume a coste' })
  await visitor.goto('/')
  await expect(score).toBeVisible()
  await visitor.goto('/?q=paralume')
  await visitor.getByRole('button', { name: 'Paralume a coste tra i preferiti', exact: true }).click()
  await visitor.getByRole('link', { name: 'Preferiti 1' }).click()
  await expect(visitor).toHaveURL('/favourites')
  await score.click()
  await expect(visitor).toHaveURL(pageOf(id))
  await visitor.context().close()
})

test('a review is written from the order, changed and deleted by who wrote it, and no one else’s moves', async ({ page, browser }) => {
  const id = 'portapenne-esagonale'
  const other = await (await browser.newContext()).newPage()
  buy(await register(other), id)
  await other.goto(pageOf(id))
  await publish(other, 5, 'Quella dell’altro.')
  await other.context().close()

  // Twice bought, and pressed twice: still one.
  const email = await register(page)
  buy(email, id)
  const order = buy(email, id, 'non-piu-in-vendita')
  await page.goto(`/orders/${order}`)
  await expect(page.getByRole('link', { name: /Lascia una recensione/ })).toHaveCount(1)
  await page.getByRole('link', { name: `Lascia una recensione di ${id}` }).click()
  await page.getByRole('radio', { name: '2 stelle' }).click()
  await page.getByRole('button', { name: 'Pubblica' }).dblclick()
  await expect(mine(page).getByRole('button', { name: 'Modifica' })).toBeVisible()
  expect(reviewsOf(email)).toEqual([{ product_id: id, stars: 2 }])
  await expect(page.getByRole('link', { name: 'Voto medio 3,5 · 2 recensioni' })).toBeVisible()
  await page.goto(`/orders/${order}`)
  await page.getByRole('link', { name: `La tua recensione di ${id}` }).click()

  await page.getByRole('button', { name: 'Modifica' }).click()
  await expect(page.getByRole('radio', { name: '2 stelle' })).toBeFocused()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByRole('button', { name: 'Annulla' }).click()
  await expect(mine(page).getByRole('img', { name: '2 su 5' })).toBeVisible()
  await page.getByRole('button', { name: 'Modifica' }).click()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByRole('button', { name: 'Salva' }).click()
  await expect(page.getByRole('link', { name: 'Voto medio 4,5 · 2 recensioni' })).toBeVisible()

  await page.getByRole('button', { name: 'Elimina' }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Eliminare la tua recensione?' })
  await dialog.getByRole('button', { name: 'Annulla' }).click()
  await expect(dialog).toBeHidden()
  expect(reviewsOf(email)).toHaveLength(1)
  await page.getByRole('button', { name: 'Elimina' }).click()
  await dialog.getByRole('button', { name: 'Elimina' }).click()
  await expect(page.getByRole('link', { name: 'Voto medio 5 · 1 recensione' })).toBeVisible()
  await expect(page.getByRole('radio', { name: '1 stella' })).toBeFocused()
  expect(reviewsOf(email)).toEqual([])
  await expect(page.getByRole('list', { name: 'Recensioni' }).getByRole('listitem')).toHaveText(/Quella dell’altro\./)
})

test('who has not bought it reads why, and a request sent around the page is refused', async ({ page, browser, baseURL }) => {
  const id = 'manopola-zigrinata'
  buy(await register(page), id)
  await page.goto(pageOf(id))
  const sent = page.waitForRequest((request) => request.method() === 'POST' && 'next-action' in request.headers())
  await publish(page, 5)
  const request = await sent

  const stranger = await (await browser.newContext({ baseURL })).newPage()
  const send = () => stranger.request.post(pageOf(id), { headers: { 'next-action': request.headers()['next-action']!, 'content-type': request.headers()['content-type']!, origin: baseURL! }, data: request.postData()! })
  const signedOut = await send()
  expect(signedOut.status()).toBe(200)
  expect(await signedOut.text()).toContain('signedOut')

  const email = await register(stranger)
  await stranger.goto(pageOf(id))
  await expect(stranger.getByRole('region', { name: 'Non hai comprato questo progetto' })).toBeVisible()
  await expect(stranger.getByRole('button', { name: 'Pubblica' })).toHaveCount(0)
  expect(await (await send()).text()).toContain('notBought')
  expect(reviewsOf(email)).toEqual([])
  await stranger.context().close()
})

/** From the panel of the project, back in with the same account or another one. */
async function signInAgain(page: Page, email: string, id: string) {
  await page.getByRole('main').getByRole('link', { name: 'Entra', exact: true }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await page.getByRole('textbox', { name: 'Codice' }).fill(await readCode(page))
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(pageOf(id))
}

for (const ends of ['when it is sent', 'in another tab']) {
  test(`a review whose session ends ${ends} says it did not go out, and is still there after signing in`, async ({ page }) => {
    const id = 'razzo-da-scrivania'
    const email = await register(page)
    buy(email, id)
    await page.goto(pageOf(id))
    await page.getByRole('radio', { name: '4 stelle' }).click()
    await page.getByLabel('Commento, se vuoi').fill('Bello.\nE dritto.')
    await page.context().clearCookies()
    if (ends === 'when it is sent') await page.getByRole('button', { name: 'Pubblica' }).click()
    else await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    const lost = page.getByRole('main').getByText('la recensione non è stata pubblicata')
    await expect(lost).toBeVisible()
    // The focus follows what was pressed, and nothing else.
    const notice = page.getByRole('main').getByRole('alert')
    if (ends === 'when it is sent') await expect(notice).toBeFocused()
    else await expect(notice).not.toBeFocused()
    expect(reviewsOf(email)).toEqual([])
    await page.reload()
    await expect(lost).toBeVisible()
    await expect(notice).not.toBeFocused()

    await signInAgain(page, email, id)
    await expect(page.getByRole('radio', { name: '4 stelle' })).toBeChecked()
    await expect(page.getByLabel('Commento, se vuoi')).toHaveValue('Bello.\nE dritto.')
    await page.getByRole('button', { name: 'Pubblica' }).click()
    await expect(mine(page).getByRole('button', { name: 'Modifica' })).toBeFocused()
    expect(reviewsOf(email)).toEqual([{ product_id: id, stars: 4 }])

    // A change is kept too, and once cancelled it does not come back.
    await page.getByRole('button', { name: 'Modifica' }).click()
    await page.getByRole('radio', { name: '2 stelle' }).click()
    await page.context().clearCookies()
    await page.getByRole('button', { name: 'Salva' }).click()
    await expect(lost).toBeVisible()
    await signInAgain(page, email, id)
    await expect(page.getByRole('radio', { name: '2 stelle' })).toBeChecked()
    await page.getByRole('button', { name: 'Annulla' }).click()
    await expect(mine(page).getByRole('img', { name: '4 su 5' })).toBeVisible()
    await page.reload()
    await expect(mine(page).getByRole('img', { name: '4 su 5' })).toBeVisible()

    // A deletion says it did not happen.
    await page.getByRole('button', { name: 'Elimina' }).click()
    await page.context().clearCookies()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Elimina' }).click()
    await expect(page.getByRole('main').getByText('la recensione non è stata eliminata')).toBeVisible()
    await expect(notice).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('main').getByRole('link', { name: 'Entra', exact: true })).toBeFocused()
    expect(reviewsOf(email)).toHaveLength(1)
  })
}

test('a review that broke on the way does not take the focus when the session ends later, elsewhere', async ({ page }) => {
  const id = 'razzo-da-scrivania'
  buy(await register(page), id)
  await page.goto(pageOf(id))
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.context().setOffline(true)
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByText('Qualcosa non ha funzionato.')).toBeVisible()
  await page.context().setOffline(false)
  const back = page.getByRole('link', { name: 'Torna al catalogo' })
  await back.focus()
  await page.context().clearCookies()
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.getByText('la recensione non è stata pubblicata')).toBeVisible()
  await expect(back).toBeFocused()
})

test('what waits to be sent about one project outlives a review of another', async ({ page }) => {
  const [first, second] = ['razzo-da-scrivania', 'trottola'] as const
  const email = await register(page)
  buy(email, first, second)
  const comment = page.getByLabel('Commento, se vuoi')
  const endSessionSending = async (button: string) => {
    await page.context().clearCookies()
    await page.getByRole('button', { name: button }).click()
    await expect(page.getByRole('main').getByText('la recensione non è stata pubblicata')).toBeVisible()
  }
  await page.goto(pageOf(first))
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await comment.fill('Del razzo.')
  await endSessionSending('Pubblica')
  await signInAgain(page, email, first)

  // Published, then a change given up.
  await page.goto(pageOf(second))
  await expect(comment).toHaveValue('')
  await publish(page, 5)
  await page.getByRole('button', { name: 'Modifica' }).click()
  await page.getByRole('button', { name: 'Annulla' }).click()
  await expect(page.getByRole('button', { name: 'Modifica' })).toBeVisible()
  await page.goto(pageOf(first))
  await expect(comment).toHaveValue('Del razzo.')
  await expect(page.getByRole('radio', { name: '4 stelle' })).toBeChecked()

  // The session ends on the other one too: each keeps its own words.
  await page.goto(pageOf(second))
  await page.getByRole('button', { name: 'Modifica' }).click()
  await comment.fill('Della trottola.')
  await endSessionSending('Salva')
  await signInAgain(page, email, second)
  await expect(comment).toHaveValue('Della trottola.')
  await page.goto(pageOf(first))
  await expect(comment).toHaveValue('Del razzo.')

  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).not.toHaveURL('/orders')
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toMatch(/Del razzo|Della trottola/)
})

test('what one person wrote is not there for another, nor after leaving the page while signed in', async ({ page, browser }) => {
  const id = 'razzo-da-scrivania'
  const next = await browser.newPage()
  const other = await register(next)
  await next.close()
  buy(other, id)
  buy(await register(page), id)
  const comment = page.getByLabel('Commento, se vuoi')
  await page.goto(pageOf(id))
  await comment.fill('Ci ho ripensato.')
  await page.getByRole('link', { name: 'Torna al catalogo' }).click()
  await expect(page).toHaveURL(`/#${id}`)
  await page.context().clearCookies()
  await page.goto(pageOf(id))
  await expect(page.getByRole('main').getByRole('link', { name: 'Entra', exact: true })).toBeVisible()
  await expect(page.getByText('non è stata pubblicata')).toHaveCount(0)

  buy(await register(page), id)
  await page.goto(pageOf(id))
  await comment.fill('Solo mio.')
  await page.context().clearCookies()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByText('non è stata pubblicata')).toBeVisible()
  await signInAgain(page, other, id)
  await expect(comment).toHaveValue('')
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('Solo mio.')
})

test('nor after leaving on purpose', async ({ page }) => {
  const id = 'razzo-da-scrivania'
  const email = await register(page)
  buy(email, id)
  await page.goto(pageOf(id))
  await page.getByLabel('Commento, se vuoi').fill('Solo mio.')
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.context().clearCookies()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await signInAgain(page, email, id)
  await expect(page.getByLabel('Commento, se vuoi')).toHaveValue('Solo mio.')
  await page.goto('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).not.toHaveURL('/orders')
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('Solo mio.')
})

test('nor for another who has not bought the project', async ({ page, browser }) => {
  const id = 'razzo-da-scrivania'
  const next = await browser.newPage()
  const other = await register(next)
  await next.close()
  buy(await register(page), id)
  await page.goto(pageOf(id))
  await page.getByLabel('Commento, se vuoi').fill('Solo mio.')
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.context().clearCookies()
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByText('non è stata pubblicata')).toBeVisible()
  await signInAgain(page, other, id)
  await expect(page.getByRole('region', { name: 'Non hai comprato questo progetto' })).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('Solo mio.')
  await page.context().clearCookies()
  await page.reload()
  await expect(page.getByRole('main').getByRole('link', { name: 'Entra', exact: true })).toBeVisible()
  await expect(page.getByText('non è stata pubblicata')).toHaveCount(0)
})

// Links kept from when the reviews had a page of their own.
for (const [path, enter, name] of [
  ['', 'Entra', 'Trottola'],
  ['/en', 'Sign in', 'Spinning top'],
] as const) {
  test(`the old address of the reviews leads to them, also after signing in, from ${path || '/'}`, async ({ page }) => {
    await page.goto(`${path}/projects/trottola/reviews`)
    await expect(page).toHaveURL(`${path}/projects/trottola#recensioni`)
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: enter, exact: true })).toBeVisible()
  })
}

test('an old link to sign in and review leads to the reviews', async ({ page }) => {
  await register(page, '/projects/trottola/reviews', undefined, 'Prova', '/projects/trottola#recensioni')
  await expect(page.getByRole('heading', { level: 1, name: 'Trottola' })).toBeVisible()
})

test('the browser’s agent publishes, changes and deletes only if the person allows it', async ({ page }) => {
  const agent = await browserAgent(page)
  const email = await register(page)
  const id = 'ingranaggio-a-sedici-denti'
  buy(email, id)
  await page.goto(pageOf(id))
  await agent.ready()
  await page.getByRole('radio', { name: '3 stelle' }).click()

  const ask = async (ref: string, says: string, answer: 'Consenti' | 'Non consentire') => {
    const done = agent.act({ ref, action: 'press' }).catch(() => null)
    await expect(question(page)).toContainText(says)
    await question(page).getByRole('button', { name: answer, exact: true }).click()
    return done
  }
  const publishes = 'Pubblica la recensione di Ingranaggio a sedici denti con il nome Prova. Lo consenti?'
  expect((await ask('Pubblica', publishes, 'Non consentire'))?.ok).toBe(false)
  expect(reviewsOf(email)).toEqual([])
  await ask('Pubblica', publishes, 'Consenti')
  await expect.poll(() => reviewsOf(email)).toEqual([{ product_id: id, stars: 3 }])

  await page.getByRole('button', { name: 'Modifica' }).click()
  await page.getByRole('radio', { name: '5 stelle' }).click()
  expect((await ask('Salva', publishes, 'Non consentire'))?.ok).toBe(false)
  expect(reviewsOf(email)).toEqual([{ product_id: id, stars: 3 }])
  await page.getByRole('button', { name: 'Annulla' }).click()

  const deletes = 'Elimina la tua recensione di Ingranaggio a sedici denti. Lo consenti?'
  await page.getByRole('button', { name: 'Elimina' }).click()
  expect((await ask('Elimina', deletes, 'Non consentire'))?.ok).toBe(false)
  expect(reviewsOf(email)).toHaveLength(1)
  await ask('Elimina', deletes, 'Consenti')
  await expect.poll(() => reviewsOf(email)).toEqual([])
})

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  const LANGUAGES = [
    { path: '', id: 'razzo-da-scrivania', stars: '3 stelle', comment: 'Commento, se vuoi', publish: 'Pubblica', edit: 'Modifica', score: /Voto medio/ },
    { path: '/en', id: 'vaso-a-spirale', stars: '3 stars', comment: 'Comment, if you like', publish: 'Publish', edit: 'Edit', score: /Average rating/ },
  ]
  for (const t of LANGUAGES) {
    test(`a long word and large text stay on the screen, from ${t.path || '/'}`, async ({ page }) => {
      const offScreen = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      buy(await register(page), t.id)
      await page.goto(t.path + pageOf(t.id))
      await page.addStyleTag({ content: 'html { font-size: 200% }' })
      expect.soft(await offScreen(), 'form').toBe(0)
      await page.getByRole('radio', { name: t.stars }).click()
      await page.getByLabel(t.comment).fill('x'.repeat(500))
      await page.getByRole('button', { name: t.publish }).click()
      await expect(page.getByRole('button', { name: t.edit })).toBeVisible()
      expect.soft(await offScreen(), 'published').toBe(0)
      await page.goto(t.path || '/')
      await expect(page.getByRole('link', { name: t.score }).first()).toBeVisible()
      await page.addStyleTag({ content: 'html { font-size: 200% }' })
      expect.soft(await offScreen(), 'catalogue').toBe(0)
    })
  }
})
