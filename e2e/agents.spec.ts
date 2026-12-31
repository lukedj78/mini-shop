import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { expect, test } from '@playwright/test'
import { browserAgent, question } from './browser-agent'
import { buy, price, readCode, register, review, typeCode } from './helpers'

test.describe('the browser’s agent', () => {
  test('reads the catalogue, changes the cart and applies a code by itself', async ({ page }) => {
    const agent = await browserAgent(page)
    await page.goto('/')
    await agent.ready('read_catalogue')
    const catalogue = await agent.call<{ id: string; price: string }[]>('read_catalogue')
    expect(catalogue).toHaveLength(8)
    expect(catalogue.find(({ id }) => id === 'trottola')).toMatchObject({ name: 'Trottola', printMinutes: 50, price: price('0,35') })

    expect(await agent.act({ ref: 'Aggiungi Trottola', action: 'press' })).toMatchObject({ ok: true })
    await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
    await page.goto('/cart')
    await agent.ready('read_cart')
    expect(await agent.names()).not.toContain('read_catalogue')
    expect(await agent.act({ ref: 'Copie di Trottola', action: 'setValue', args: [4] })).toMatchObject({ ok: true })
    await expect(page.getByRole('link', { name: 'Carrello 4' })).toBeVisible()
    expect(await agent.act({ ref: 'Codice sconto', action: 'setValue', args: ['MINI15'] }, { ref: 'Applica', action: 'press' })).toMatchObject({ ok: true })
    await expect.poll(() => agent.call('read_cart')).toEqual({
      projects: [{ name: 'Trottola', copies: 4, pricePerCopy: price('0,35') }],
      subtotal: price('1,40'),
      discountCode: 'MINI15',
      discount: price('0,21'),
      total: price('1,19'),
    })
  })

  test('finds every control by its name', async ({ page }) => {
    const agent = await browserAgent(page)
    await register(page)
    await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
    await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
    for (const path of ['/', '/cart', '/checkout', '/orders', '/login', '/register', '/passkey']) {
      await page.goto(path)
      await agent.ready()
      await expect.poll(async () => (await agent.snapshot()).length).toBeGreaterThan(0)
      for (const { component, label, ref } of await agent.snapshot()) expect(label, `${path}: ${component} ${ref} has no name`).toBeTruthy()
    }
  })

  test('pays only if the person allows it, and never sees a card', async ({ page }) => {
    const agent = await browserAgent(page)
    await register(page)
    await page.getByRole('button', { name: 'Aggiungi Trottola' }).click()
    await expect(page.getByRole('link', { name: 'Carrello 1' })).toBeVisible()
    await page.goto('/checkout')
    await agent.ready()
    await page.getByRole('button', { name: 'Usa la carta 4242 4242 4242 4242' }).click()
    expect(JSON.stringify([await agent.snapshot(), await agent.call('query', { text: 'carta' })])).not.toMatch(/4242|Numero della carta/)

    const pay = { ref: `Paga ${price('0,35')}`, action: 'press' }
    const refused = agent.act(pay)
    await expect(question(page)).toContainText(`Paga ${price('0,35')} con la carta di prova e conferma l’ordine. Lo consenti?`)
    // It cannot answer for the person.
    expect(JSON.stringify(await agent.snapshot())).not.toContain('Consenti')
    await question(page).getByRole('button', { name: 'Non consentire' }).click()
    expect((await refused).ok).toBe(false)
    await expect(page).toHaveURL('/checkout')

    const allowed = agent.act(pay).catch(() => null) // The page may leave before the answer arrives.
    await question(page).getByRole('button', { name: 'Consenti', exact: true }).click()
    await expect(page).toHaveURL(/\/orders\/\d+\?paid=1$/)
    await allowed
  })

  test('creates an account only if the person allows it, and never sees the code', async ({ page }) => {
    const agent = await browserAgent(page)
    const email = `agente-${crypto.randomUUID()}@example.com`
    await page.goto('/register')
    await agent.ready()
    expect(
      await agent.act(
        { ref: 'Nome', action: 'setValue', args: ['Prova'] },
        { ref: 'Email', action: 'setValue', args: [email] },
        { ref: 'Ricevi un codice', action: 'press' },
      ),
    ).toMatchObject({ ok: true })

    const code = await readCode(page)
    const seen = JSON.stringify([await agent.snapshot(), await agent.call('query', { text: 'codice' })])
    expect(seen).not.toContain(code)
    expect(seen).not.toContain(code.slice(0, 3) + ' ' + code.slice(3))
    await page.getByRole('textbox', { name: 'Codice' }).fill(code)

    const refused = agent.act({ ref: 'Conferma', action: 'press' })
    await expect(question(page)).toContainText(`Crea un account per ${email}. Lo consenti?`)
    await question(page).getByRole('button', { name: 'Non consentire' }).click()
    expect((await refused).ok).toBe(false)
    await expect(page).toHaveURL('/register')
    // The person still can.
    await typeCode(page, code)
    await expect(page).toHaveURL(/\/passkey/)
  })
})

test('over MCP there is only the catalogue', async ({ baseURL, request, page }) => {
  const client = new Client({ name: 'mini-shop-test', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL('/eve/v1/mcp', baseURL)))
  const { tools } = await client.listTools()
  expect(tools.map(({ name }) => name)).toEqual(['find_projects'])

  const found = await client.callTool({ name: 'find_projects', arguments: { maxPrintMinutes: 60, locale: 'en' } })
  expect(found.structuredContent).toMatchObject({ projects: expect.arrayContaining([expect.objectContaining({ id: 'trottola', printMinutes: 50, price: '€0.35' })]) })

  // What is similar, as the project's page says it, and nothing more about why.
  const similar = await client.callTool({ name: 'find_projects', arguments: { likeId: 'ingranaggio-a-sedici-denti' } })
  expect(similar.structuredContent).toMatchObject({ projects: [{ id: 'manopola-zigrinata' }] })
  expect(JSON.stringify(similar)).not.toContain('labels')
  for (const [likeId, maxPrintMinutes, ids] of [
    ['vaso-a-spirale', 200, ['razzo-da-scrivania', 'portapenne-esagonale']],
    ['vaso-a-spirale', 60, []],
    ['drago', 1000, []],
  ] as const) {
    const { structuredContent } = await client.callTool({ name: 'find_projects', arguments: { likeId, maxPrintMinutes } })
    expect((structuredContent as { projects: { id: string }[] }).projects.map(({ id }) => id)).toEqual(ids)
  }

  // What costs less than the project, or no more than an amount: that amount counts.
  for (const [spending, ids] of [
    [{ cheaper: true }, ['razzo-da-scrivania', 'portapenne-esagonale']],
    [{ maxPriceCents: 245 }, ['razzo-da-scrivania', 'portapenne-esagonale']],
    [{ maxPriceCents: 244 }, ['razzo-da-scrivania']],
    [{ cheaper: true, maxPrintMinutes: 180 }, ['portapenne-esagonale']],
  ] as const) {
    const { structuredContent } = await client.callTool({ name: 'find_projects', arguments: { likeId: 'vaso-a-spirale', ...spending } })
    expect((structuredContent as { projects: { id: string }[] }).projects.map(({ id }) => id)).toEqual(ids)
  }

  // Longer than 3 hours, and a project that is not on sale: nothing is similar to it, and the tool says why.
  const longer = await client.callTool({ name: 'find_projects', arguments: { likeId: 'vaso-a-spirale', minPrintMinutes: 181 } })
  expect((longer.structuredContent as { projects: { id: string }[] }).projects.map(({ id }) => id)).toEqual(['paralume-a-coste', 'razzo-da-scrivania'])
  expect(longer.structuredContent).not.toHaveProperty('notOnSale')
  const withdrawn = await client.callTool({ name: 'find_projects', arguments: { likeId: 'drago' } })
  expect(withdrawn.structuredContent).toEqual({ notOnSale: true, projects: [] })

  // The vote and how many gave it, never their words or names.
  const email = await register(page, '/', undefined, 'Nome Riservato')
  buy(email, 'torre-degli-scacchi')
  review(email, 'torre-degli-scacchi', 4)
  const rated = await client.callTool({ name: 'find_projects', arguments: { bestRatedFirst: true } })
  const rook = (rated.structuredContent as { projects: { id: string }[] }).projects.find(({ id }) => id === 'torre-degli-scacchi')
  expect(rook).toMatchObject({ rating: { average: expect.stringMatching(/^[1-5](,\d)?$/), reviews: expect.any(Number) } })
  expect(Object.keys((rook as unknown as { rating: object }).rating)).toEqual(['average', 'reviews'])
  expect(JSON.stringify(rated)).not.toContain('Nome Riservato')

  // What it does not list, it does not run either.
  for (const name of ['read_orders', 'show_project', 'agent_start']) {
    const refused = await client.callTool({ name, arguments: { number: 1001, message: 'ciao' } }).then(({ isError }) => isError, () => true)
    expect(refused, name).toBe(true)
  }
  await client.close()

  // A page on another site can't use it through a person's browser.
  const elsewhere = await request.post('/eve/v1/mcp', { headers: { origin: 'https://example.org', accept: 'application/json, text/event-stream' }, data: { jsonrpc: '2.0', id: 1, method: 'tools/list' } })
  expect(elsewhere.status()).toBe(403)
})
