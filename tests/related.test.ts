import { beforeEach, describe, expect, it } from 'vitest'
import { user } from '@/lib/db/auth-schema'
import { openDatabase, type Database } from '@/lib/db/open'
import { orderLines, orders } from '@/lib/db/schema'
import { listProducts } from '@/lib/shop/catalogue'
import { alsoBought } from '@/lib/shop/related'

const [VASE, GEAR, SHADE, KNOB, PENS] = ['vaso-a-spirale', 'ingranaggio-a-sedici-denti', 'paralume-a-coste', 'manopola-zigrinata', 'portapenne-esagonale']

describe('what the people who bought a project bought too', () => {
  let db: Database
  let payments = 0
  const buy = (person: string, ...productIds: string[]) => {
    db.insert(user).values({ id: person, name: person, email: `${person}@example.com`, emailVerified: true }).onConflictDoNothing().run()
    const { number } = db
      .insert(orders)
      .values({ userId: person, paymentKey: `${++payments}`, subtotalCents: 35, discountPercent: 0, discountCents: 0, totalCents: 35, createdAt: new Date() })
      .returning()
      .get()
    productIds.forEach((productId, position) => db.insert(orderLines).values({ orderNumber: number, position, productId, nameIt: 'x', nameEn: 'x', unitPriceCents: 35, copies: 1 }).run())
  }
  const ids = (productId: string) => alsoBought(db, listProducts(db, 'it'), productId).map(({ id }) => id)

  beforeEach(() => {
    db = openDatabase(':memory:')
    db.delete(orderLines).run()
    db.delete(orders).run()
  })

  it('takes three different people, in one order or in more', () => {
    buy('a', VASE, GEAR)
    buy('b', VASE)
    buy('b', GEAR)
    expect(ids(VASE)).toEqual([])
    // The same people again are still two, and one who bought only one of the two doesn't count.
    buy('a', VASE, GEAR)
    buy('a', GEAR)
    buy('c', GEAR)
    expect(ids(VASE)).toEqual([])
    buy('c', VASE)
    expect(ids(VASE)).toEqual([GEAR])
    expect(ids(GEAR)).toEqual([VASE])
    expect(ids(SHADE)).toEqual([])
  })

  it('puts first what most people have in common, then follows the shop, and stops at three', () => {
    for (const person of ['a', 'b', 'c']) buy(person, PENS, KNOB, SHADE, GEAR, VASE)
    expect(ids(VASE)).toEqual([GEAR, SHADE, KNOB])
    buy('d', VASE, PENS)
    // More orders by people already counted move nothing.
    for (const person of ['a', 'b', 'c']) buy(person, KNOB)
    expect(ids(VASE)).toEqual([PENS, GEAR, SHADE])
  })

  it('leaves out what is no longer on sale, and makes room for the next', () => {
    for (const person of ['a', 'b', 'c']) buy(person, VASE, 'lampada-sparita', GEAR, SHADE, KNOB)
    expect(ids(VASE)).toEqual([GEAR, SHADE, KNOB])
  })
})
