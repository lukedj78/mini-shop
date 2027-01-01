import { expect, test, type Page } from '@playwright/test'
import Sqlite from 'better-sqlite3'

/** An amount as the Italian pages write it: the space before the euro sign is a non-breaking one. */
export const price = (amount: string) => `${amount}\u00a0€`

/** The code in the demo inbox, without its space. Waits for one other than `previous`. */
export async function readCode(page: Page, previous = '') {
  const inbox = page.getByTestId('inbox-code')
  const read = async () => ((await inbox.textContent()) ?? '').replace(/\s/g, '')
  await expect.poll(read).not.toBe(previous)
  return read()
}

/** Another six digits: what a person who misreads the code would type. */
export const wrong = (code: string, by = 1) => String((Number(code) + by) % 1_000_000).padStart(6, '0')

export async function typeCode(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Codice' }).fill(code)
  await page.getByRole('button', { name: /^(Entra|Conferma)$/ }).click()
}

/** Makes a new account and leaves the page at `next`, or at `lands` where that leads elsewhere. Every test has its own, so they can run together. */
export async function register(page: Page, next = '/', email = `prova-${crypto.randomUUID()}@example.com`, name = 'Prova', lands = next) {
  await page.goto(`/register?next=${encodeURIComponent(next)}`)
  await page.getByLabel('Nome').fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await typeCode(page, await readCode(page))
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(lands)
  return email
}

/** Writes a discount of 20% in the shop of this run, or changes when it expires. */
export function setDiscount(code: string, expiresAt: Date) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  db.prepare('insert into discount_codes (code, percent, expires_at) values (?, 20, ?) on conflict (code) do update set expires_at = excluded.expires_at').run(code, expiresAt.getTime())
  db.close()
}

/** Writes orders of one project for this person, a minute apart, and gives their numbers from the newest. */
export function addOrders(email: string, count: number) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  const order = db.prepare(
    "insert into orders (user_id, payment_key, subtotal_cents, discount_percent, discount_cents, total_cents, created_at) select id, ?, 35, 0, 0, 35, ? from user where email = ?",
  )
  const line = db.prepare("insert into order_lines select ?, 1, id, name_it, name_en, price_cents, 1 from products where id = 'trottola'")
  const start = Date.now() - count * 60_000
  const numbers = db.transaction(() =>
    Array.from({ length: count }, (_, index) => {
      const number = Number(order.run(`many-${index}`, start + index * 60_000, email).lastInsertRowid)
      line.run(number)
      return number
    }),
  )()
  db.close()
  return numbers.reverse()
}

/** Writes one order of these projects for this person, and gives its number. */
export function buy(email: string, ...productIds: string[]) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  const number = Number(
    db
      .prepare("insert into orders (user_id, payment_key, subtotal_cents, discount_percent, discount_cents, total_cents, created_at) select id, ?, 35, 0, 0, 35, ? from user where email = ?")
      .run(crypto.randomUUID(), Date.now() - 600_000, email).lastInsertRowid,
  )
  for (const [index, id] of productIds.entries()) db.prepare('insert into order_lines (order_number, position, product_id, name_it, name_en, unit_price_cents, copies) values (?, ?, ?, ?, ?, 35, 1)').run(number, index + 1, id, id, id)
  db.close()
  return number
}

/** The account behind this email, as the pages know it. */
export function accountOf(email: string) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { readonly: true, timeout: 5000 })
  const { id } = db.prepare('select id from user where email = ?').get(email) as { id: string }
  db.close()
  return id
}

/** What this person has published: the project and the stars. */
export function reviewsOf(email: string) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { readonly: true, timeout: 5000 })
  const found = db.prepare('select product_id, stars from reviews join user on user.id = user_id where email = ?').all(email)
  db.close()
  return found
}

/** Writes a review of this project by this person, as if they had published it. */
export function review(email: string, productId: string, stars: number) {
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  db.prepare('insert into reviews (product_id, user_id, stars, created_at) select ?, id, ?, ? from user where email = ?').run(productId, stars, Date.now(), email)
  db.close()
}

/** Puts every project of this page's cart at 99 copies, the most there can be. */
export async function fillCart(page: Page) {
  const id = (await page.context().cookies()).find((cookie) => cookie.name === 'mini-shop-cart')?.value
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  db.prepare('update cart_lines set copies = 99 where cart_id = ?').run(id)
  db.close()
}

/**
 * For the tests that change what everyone sees in the shop of the run: Playwright starts them only when no other test is
 * running, and nothing else starts until they end. Every other test can count and measure all the projects.
 */
export const ALONE = { lock: '-exclusive-' }

/**
 * Takes projects off sale while this page's next presses are on their way, one press for each project, and puts them back
 * before each answer reaches the page: the shop of the run is the same for every test, so the test that calls this must be
 * declared `ALONE`. Nothing is sent before `until`.
 */
export async function goneAtNextPress(page: Page, ids: string[], until?: Promise<void>) {
  expect(test.info().locks, 'a test that takes a project off sale is declared ALONE').toContain(ALONE.lock)
  // Only the actions' own requests: the pages the browser loads ahead go through as they are.
  let presses = 0
  await page.route('**/*', async (route) => {
    if (presses >= ids.length || route.request().method() !== 'POST') return route.fallback()
    presses += 1
    await until
    const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
    // Carts that other tests left behind may hold these projects: their lines stay, and find them again when they are back.
    db.pragma('foreign_keys = OFF')
    const rows = ids.map((id) => db.prepare('select * from products where id = ?').get(id) as Record<string, unknown>)
    for (const id of ids) db.prepare('delete from products where id = ?').run(id)
    try {
      await route.fulfill({ response: await route.fetch() })
    } finally {
      for (const row of rows) {
        const columns = Object.keys(row)
        db.prepare(`insert into products (${columns.join()}) values (${columns.map(() => '?').join()})`).run(...Object.values(row))
      }
      db.close()
    }
  })
}
