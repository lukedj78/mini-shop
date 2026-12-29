import { expect, type Page } from '@playwright/test'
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

/** Makes a new account and leaves the page at `next`. Every test has its own, so they can run together. */
export async function register(page: Page, next = '/', email = `prova-${crypto.randomUUID()}@example.com`) {
  await page.goto(`/register?next=${encodeURIComponent(next)}`)
  await page.getByLabel('Nome').fill('Prova')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await typeCode(page, await readCode(page))
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(next)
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

/** Puts every project of this page's cart at 99 copies, the most there can be. */
export async function fillCart(page: Page) {
  const id = (await page.context().cookies()).find((cookie) => cookie.name === 'mini-shop-cart')?.value
  const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
  db.prepare('update cart_lines set copies = 99 where cart_id = ?').run(id)
  db.close()
}

/**
 * Takes a project off sale while this page's next press is on its way, and puts it back before the answer reaches the page:
 * the shop of the run is the same for every test, so it is missing only for that one request.
 */
export async function goneAtNextPress(page: Page, id: string) {
  // Only the action's own request: the pages the browser loads ahead go through as they are.
  let pressed = false
  await page.route('**/*', async (route) => {
    if (pressed || route.request().method() !== 'POST') return route.fallback()
    pressed = true
    const db = new Sqlite(process.env.E2E_DATABASE_FILE, { timeout: 5000 })
    const row = db.prepare('select * from products where id = ?').get(id) as Record<string, unknown>
    const columns = Object.keys(row)
    db.prepare('delete from products where id = ?').run(id)
    try {
      await route.fulfill({ response: await route.fetch() })
    } finally {
      db.prepare(`insert into products (${columns.join()}) values (${columns.map(() => '?').join()})`).run(...Object.values(row))
      db.close()
    }
  })
}
