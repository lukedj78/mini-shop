import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { readCode, register, typeCode, wrong } from './helpers'

// The message under the field, not its copy for screen readers.
const codeError = (page: Page) =>
  page.locator('[data-slot="field-error"]', { hasText: 'Il codice non è corretto o non vale più. Riprova o chiedine un altro.' })

/** A fingerprint reader that always says yes, with no passkey on it yet. */
async function addAuthenticator(context: BrowserContext, page: Page) {
  const devtools = await context.newCDPSession(page)
  await devtools.send('WebAuthn.enable')
  await devtools.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  })
}

test('while an email is leaving, nothing else changes the address its answer is about', async ({ page }) => {
  await page.goto('/login')
  const sent: string[] = []
  let answer = () => {}
  const held = new Promise<void>((resolve) => (answer = resolve))
  await page.route('**/login*', async (route) => {
    if (route.request().method() === 'POST') {
      sent.push(route.request().postData() ?? '')
      await held
    }
    await route.continue()
  })
  const email = page.getByLabel('Email')
  const demo = page.getByRole('button', { name: 'Usa questo' })
  await email.fill('nessuno@example.com')
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect.poll(() => sent.length).toBe(1)
  // Pressed as a person would: a button that waits keeps its place and does nothing.
  await demo.click({ force: true })
  await email.press('End')
  await email.pressSequentially('x')
  await expect(email).toHaveValue('nessuno@example.com')
  answer()
  await expect(page.locator('[data-slot="field-error"]', { hasText: 'Non c’è un account con questa email.' })).toBeVisible()
  await expect(email).toHaveValue('nessuno@example.com')
  expect(sent).toHaveLength(1)
  // The answer arrived: now it goes.
  await demo.click()
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()
})

test('signs in with the demo account and a code, keeps the cart, and leaves it empty when signing out', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()

  await page.getByRole('link', { name: 'Entra' }).click()
  await page.getByRole('button', { name: 'Usa questo' }).click()
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()
  const code = await readCode(page)
  await typeCode(page, wrong(code))
  await expect(codeError(page)).toBeVisible()
  await typeCode(page, code)

  await expect(page.getByRole('heading', { name: 'Vuoi entrare senza codice?' })).toBeVisible()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.getByRole('link', { name: 'Ordini' }).click()
  await page.getByRole('button', { name: 'Esci' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Entra' })).toBeVisible()
  // PRD, US-3: «Uscendo, il carrello su quel browser si svuota.»
  await expect(page.getByRole('link', { name: /^Carrello/ })).toHaveText('Carrello')
  await page.goto('/cart')
  await expect(page.getByRole('heading', { name: 'Il carrello è vuoto' })).toBeVisible()
})

test('signing out of the English site stays in English', async ({ page }) => {
  await register(page)
  await page.goto('/en/orders')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('link', { name: /^(Entra|Sign in)$/ })).toBeVisible()
  await expect(page).toHaveURL('/en')
})

test('a code works once, and after five mistakes only a new one does', async ({ page, browser }) => {
  const email = await register(page)
  const other = await (await browser.newContext()).newPage()
  await other.goto('/login')
  await other.getByLabel('Email').fill(email)
  await other.getByRole('button', { name: 'Ricevi un codice' }).click()
  const first = await readCode(other)
  // The message stays between one attempt and the next, so it is the answer that says an attempt was made.
  const refuse = async (code: string) => {
    const answer = other.waitForResponse((response) => response.request().method() === 'POST')
    await typeCode(other, code)
    await (await answer).finished()
    await expect(codeError(other)).toBeVisible()
  }
  // The same one each time: a refused value is asked again.
  for (let attempt = 0; attempt < 5; attempt++) await refuse(wrong(first))
  await refuse(first)
  await expect(other).toHaveURL('/login')

  await other.getByRole('button', { name: 'Invia un altro codice' }).click()
  await typeCode(other, await readCode(other, first))
  await expect(other.getByRole('heading', { name: 'Vuoi entrare senza codice?' })).toBeVisible()
})

test('another browser does not see the code', async ({ page, browser }) => {
  const email = await register(page)
  const theirs = await (await browser.newContext()).newPage()
  const mine = await (await browser.newContext()).newPage()
  // One after the other: a new code for an address takes the place of the one before.
  for (const each of [theirs, mine]) {
    await each.goto('/login')
    await each.getByLabel('Email').fill(email)
    await each.getByRole('button', { name: 'Ricevi un codice' }).click()
    await readCode(each)
  }
  const code = await readCode(mine)
  await theirs.reload()
  await expect(theirs.locator('body')).not.toContainText(code)
  expect(await theirs.content()).not.toContain(code)
})

test('refuses an unknown email, and a registration that breaks the rules', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('nessuno@example.com')
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByText('Non c’è un account con questa email.')).toBeVisible()

  await page.getByRole('link', { name: 'Creane uno' }).click()
  await expect(page.getByRole('heading', { name: 'Crea un account' })).toBeVisible()
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByText('Scrivi un nome, anche inventato.')).toBeVisible()
  await expect(page.getByLabel('Nome')).toBeFocused()
  await page.getByLabel('Nome').fill('Prova')
  await page.getByLabel('Email').fill('prova@posta.it')
  await expect(page.getByText('Usa un indirizzo che finisce con @example.com.')).toBeVisible()
  await page.getByLabel('Email').fill('ADA@example.com')
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByText('Questa email ha già un account. Entra con quella.')).toBeVisible()
})

test('an email that was unknown is asked again once it has an account', async ({ page, browser }) => {
  const email = `dopo-${crypto.randomUUID()}@example.com`
  const send = page.getByRole('button', { name: 'Ricevi un codice' })
  await page.goto('/login')
  await page.getByLabel('Email').fill('ada')
  await send.click()
  await expect(page.getByText('Controlla l’indirizzo: deve essere come nome@example.com.')).toBeVisible()
  await page.getByLabel('Email').fill(email)
  await send.click()
  await expect(page.getByText('Non c’è un account con questa email.')).toBeVisible()

  const other = await (await browser.newContext()).newPage()
  await register(other, '/', email)
  await send.click()
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()
})

test('says so when the network is down, and sends it again', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.route('**/login', (route) => (route.request().method() === 'POST' ? route.abort() : route.continue()))
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Qualcosa non ha funzionato' })).toBeVisible()
  await page.unroute('**/login')
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()

  await page.route('**/login', (route) => (route.request().method() === 'POST' ? route.abort() : route.continue()))
  await page.getByRole('button', { name: 'Invia un altro codice' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Qualcosa non ha funzionato' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Scrivi il codice' })).toBeVisible()
})

test('if the email is taken while the code is being typed, asking for another says so', async ({ page, browser }) => {
  const email = `presa-${crypto.randomUUID()}@example.com`
  await page.goto('/register')
  await page.getByLabel('Nome').fill('Prova')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await readCode(page)
  await register(await (await browser.newContext()).newPage(), '/', email)
  await page.getByRole('button', { name: 'Invia un altro codice' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Questa email ha già un account.' })).toBeVisible()
})

test('changing language on the way to pay still goes back to the payment', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
  await page.goto('/register?next=/checkout')
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en/register?next=%2Fcheckout')
  await page.getByLabel('Name').fill('Test')
  await page.getByLabel('Email').fill(`test-${crypto.randomUUID()}@example.com`)
  await page.getByRole('button', { name: 'Get a code' }).click()
  await page.getByRole('textbox', { name: 'Code' }).fill(await readCode(page))
  await page.getByRole('button', { name: 'Confirm' }).click()
  await page.getByRole('link', { name: 'Not now' }).click()
  await expect(page).toHaveURL('/en/checkout')
})

test('creating an account on the way to pay goes back to the payment', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
  await page.getByRole('link', { name: 'Carrello 1' }).click()
  await page.getByRole('link', { name: 'Vai al pagamento' }).click()
  await expect(page).toHaveURL('/login?next=%2Fcheckout')
  await page.getByRole('link', { name: 'Creane uno' }).click()
  await page.getByLabel('Nome').fill('Prova')
  await page.getByLabel('Email').fill(`prova-${crypto.randomUUID()}@example.com`)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await typeCode(page, await readCode(page))
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL('/checkout')
})

test('creates a passkey and signs in with it alone', async ({ page, context }) => {
  await addAuthenticator(context, page)
  await register(page, '/orders')
  await page.getByRole('link', { name: 'Crea una passkey' }).click()
  await page.getByRole('button', { name: 'Crea una passkey' }).click()
  await expect(page).toHaveURL('/orders')
  await page.getByRole('button', { name: 'Esci' }).click()

  await page.getByRole('link', { name: 'Entra' }).click()
  await page.getByRole('button', { name: 'Entra con una passkey' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Ordini' })).toBeVisible()
})

test('without a passkey on the device it suggests the code', async ({ page, context }) => {
  await addAuthenticator(context, page)
  await page.goto('/login')
  await page.getByRole('button', { name: 'Entra con una passkey' }).click()
  await expect(page.getByText('Entra con il codice, poi potrai crearne una dalla pagina degli ordini.')).toBeVisible()
})

test('orders ask to sign in and come back; an address outside the shop is ignored', async ({ page }) => {
  await page.goto('/orders')
  await expect(page).toHaveURL('/login?next=%2Forders')
  await register(page, '/orders')
  await expect(page.getByRole('heading', { name: 'Non hai ancora ordini' })).toBeVisible()
  await page.goto('/login?next=https://example.org')
  await expect(page).toHaveURL('/')
})

test('a receipt asks to sign in and comes back', async ({ page }) => {
  await page.goto('/orders/1001/receipt')
  await expect(page).toHaveURL('/login?next=%2Forders%2F1001%2Freceipt')
  // Someone else's, so what opens is a page that does not exist: here it is the address that counts.
  await register(page, '/orders/1001/receipt')
})

test('codes cannot be asked for or used over HTTP', async ({ request }) => {
  for (const path of ['email-otp/send-verification-otp', 'sign-in/email-otp', 'sign-up/email']) {
    const response = await request.post(`/api/auth/${path}`, { data: { email: 'x@posta.it', otp: '123456', type: 'sign-in', password: 'x', name: 'x' } })
    expect(response.status(), path).toBeGreaterThanOrEqual(400)
  }
})

test('who shares an account cannot touch the sessions or the passkeys of the others', async ({ page, browser }) => {
  const email = await register(page)
  const other = await (await browser.newContext()).newPage()
  await other.goto('/login')
  await other.getByLabel('Email').fill(email)
  await other.getByRole('button', { name: 'Ricevi un codice' }).click()
  await typeCode(other, await readCode(other))
  await expect(other.getByRole('link', { name: 'Ordini' })).toBeVisible()

  const headers = { origin: new URL(page.url()).origin }
  expect((await other.request.get('/api/auth/list-sessions')).status()).toBe(404)
  for (const path of ['revoke-other-sessions', 'revoke-sessions', 'revoke-session']) {
    expect((await other.request.post(`/api/auth/${path}`, { headers, data: { token: 'x' } })).status(), path).toBe(404)
  }
  expect((await other.request.get('/api/auth/passkey/list-user-passkeys')).status()).toBe(404)
  for (const path of ['update-passkey', 'delete-passkey']) {
    expect((await other.request.post(`/api/auth/passkey/${path}`, { headers, data: { id: 'x', name: 'x' } })).status(), path).toBe(404)
  }
  const { session } = (await (await other.request.get('/api/auth/get-session')).json()) as { session: object }
  expect(session).toMatchObject({ ipAddress: null, userAgent: null })
  await page.reload()
  await expect(page.getByRole('link', { name: 'Ordini' })).toBeVisible()
})
