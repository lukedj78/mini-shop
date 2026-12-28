import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabase } from '@/lib/db/open'
import { orders, products } from '@/lib/db/schema'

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

  it('keeps every price as a whole number of cents', () => {
    const db = openDatabase(':memory:')
    for (const { id, priceCents } of db.select().from(products).all()) {
      expect(Number.isInteger(priceCents) && priceCents > 0, id).toBe(true)
    }
  })
})
