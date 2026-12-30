import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import SQLite from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabase } from '@/lib/db/open'
import { orders, products } from '@/lib/db/schema'
import { PRODUCTS } from '@/lib/db/seed'
import { saveReview } from '@/lib/shop/reviews'

describe('the database', () => {
  let folder: string
  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'mini-shop-'))
  })
  afterEach(() => rmSync(folder, { recursive: true }))

  it('is created and filled at the first start, and a restart changes nothing', () => {
    const file = path.join(folder, 'new', 'shop.db')
    const first = openDatabase(file)
    expect(first.select().from(products).all()).toHaveLength(8)
    first.update(products).set({ priceCents: 1 }).run()
    first.$client.close()

    const second = openDatabase(file)
    expect(second.select().from(products).all()).toHaveLength(8)
    expect(second.select().from(products).all().every(({ priceCents }) => priceCents === 1)).toBe(true)
    expect(second.select().from(orders).all()).toHaveLength(2)
    second.$client.close()
  })

  /** A shop as it was before this migration, with nothing in it yet. */
  function shopBefore(file: string, migration: string) {
    const migrations = path.join(folder, 'migrations')
    cpSync('lib/db/migrations', migrations, { recursive: true })
    const journal = path.join(migrations, 'meta/_journal.json')
    const { entries, ...rest } = JSON.parse(readFileSync(journal, 'utf8')) as { entries: { tag: string }[] }
    const before = entries.slice(0, entries.findIndex(({ tag }) => tag === migration))
    expect(before.length).toBeGreaterThan(0)
    writeFileSync(journal, JSON.stringify({ ...rest, entries: before }))
    const old = new SQLite(file)
    migrate(drizzle(old), { migrationsFolder: migrations })
    return old
  }

  it('keeps the orders of a shop that was open before the reviews', () => {
    const file = path.join(folder, 'shop.db')
    const old = shopBefore(file, '0002_reviews')
    old.exec(`
      insert into user (id, name, email, email_verified, created_at, updated_at) values ('demo-ada', 'Ada', 'ada@example.com', 1, 0, 0);
      insert into products values ('trottola', 'Trottola', 'Spinning top', 'x', 'x', 50, 35, 1);
      insert into orders (number, user_id, payment_key, subtotal_cents, discount_percent, discount_cents, total_cents, created_at, reference) values (1500, 'demo-ada', 'old', 35, 0, 0, 35, 0, 4321);
      insert into order_lines values (1500, 1, 'trottola', 'Trottola', 'Spinning top', 35, 1);
    `)
    const kept = () => ['orders', 'order_lines'].map((table) => old.prepare(`select * from ${table} where ${table === 'orders' ? 'number' : 'order_number'} = 1500`).all())
    const held = kept()

    const db = openDatabase(file)
    expect(kept()).toEqual(held)
    old.close()
    expect(saveReview(db, { userId: 'demo-ada', productId: 'trottola', stars: 5, comment: '' })).toBeNull()
    db.$client.close()
  })

  it('gives their labels to the projects of a shop that was already open, and touches nothing else', () => {
    const file = path.join(folder, 'shop.db')
    const old = shopBefore(file, '0003_product_labels')
    const insert = old.prepare('insert into products values (@id, @nameIt, @nameEn, @descriptionIt, @descriptionEn, @printMinutes, @priceCents, @position)')
    for (const product of PRODUCTS) insert.run({ ...product, priceCents: 1 })
    insert.run({ ...PRODUCTS[0], id: 'drago' })
    old.exec(`
      insert into user (id, name, email, email_verified, created_at, updated_at) values ('demo-ada', 'Ada', 'ada@example.com', 1, 0, 0);
      insert into orders (number, user_id, payment_key, subtotal_cents, discount_percent, discount_cents, total_cents, created_at, reference) values (1500, 'demo-ada', 'old', 35, 0, 0, 35, 0, 4321);
      insert into order_lines values (1500, 1, 'trottola', 'Trottola', 'Spinning top', 35, 1);
      insert into carts values ('a-cart', null, 0);
      insert into cart_lines values ('a-cart', 'trottola', 3, 0);
      insert into reviews values ('trottola', 'demo-ada', 5, 'Gira bene.', 0);
    `)
    const kept = () => ['orders', 'order_lines', 'carts', 'cart_lines', 'reviews', 'user'].map((table) => old.prepare(`select * from ${table}`).all())
    const held = kept()

    const db = openDatabase(file)
    expect(kept()).toEqual(held)
    old.close()
    const labels = new Map(db.select().from(products).all().map((product) => [product.id, product.labels]))
    // The same a new shop has. One the shop added by itself has none.
    expect(labels).toEqual(new Map([...PRODUCTS.map((product) => [product.id, product.labels] as const), ['drago', []]]))
    expect(db.select().from(products).all().filter(({ priceCents }) => priceCents === 1)).toHaveLength(8)
    db.$client.close()
  })

  it('keeps every price as a whole number of cents', () => {
    const db = openDatabase(':memory:')
    for (const { id, priceCents } of db.select().from(products).all()) {
      expect(Number.isInteger(priceCents) && priceCents > 0, id).toBe(true)
    }
  })
})
