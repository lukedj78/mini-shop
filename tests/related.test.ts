import { beforeEach, describe, expect, it } from 'vitest'
import { user } from '@/lib/db/auth-schema'
import { openDatabase, type Database } from '@/lib/db/open'
import { orderLines, orders } from '@/lib/db/schema'
import { listProducts, type Product } from '@/lib/shop/catalogue'
import { alsoBought, similarTo } from '@/lib/shop/related'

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

describe('the projects like another', () => {
  const all = listProducts(openDatabase(':memory:'), 'it')
  const ids = (products: Product[], productId: string, shown: Product[] = []) => similarTo(products, productId, shown).map(({ id }) => id)

  it('share a label, the most in common first and then the closest', () => {
    expect(ids(all, VASE)).toEqual([SHADE, 'razzo-da-scrivania', PENS])
    expect(ids(all, GEAR)).toEqual([KNOB])
    // Three of the four that are for the home, for the desk or decorate: the furthest stays out.
    expect(ids(all, 'razzo-da-scrivania')).toHaveLength(3)
  })

  it('leave out what the page already shows', () => {
    expect(ids(all, VASE, all.filter(({ id }) => id === SHADE))).toEqual(['razzo-da-scrivania', PENS])
    expect(ids(all, GEAR, all.filter(({ id }) => id === KNOB))).toEqual([])
  })

  it('are none for a project without labels, or with nobody like it', () => {
    expect(ids(all.map((product) => ({ ...product, labels: [] })), VASE)).toEqual([])
    expect(ids(all.filter(({ id }) => id !== KNOB), GEAR)).toEqual([])
    expect(ids(all, 'nothing')).toEqual([])
  })

  it('measure time and price alike and in proportion, and follow the shop when they are as far', () => {
    const like = (id: string, printMinutes: number, priceCents: number): Product => ({ ...all[0]!, id, printMinutes, priceCents, labels: ['game'] })
    // Half and double are as far; half more of both is further, though fewer minutes and cents away than the double.
    const made = [like('this', 100, 100), like('both', 150, 150), like('double-price', 100, 200), like('double-time', 200, 100), like('half-time', 50, 100)]
    expect(ids(made, 'this')).toEqual(['double-price', 'double-time', 'half-time'])
    // One more label in common counts more than any distance.
    const far = { ...like('far', 5000, 5000), labels: ['game', 'home'] as Product['labels'] }
    expect(ids([...made, far].map((each) => (each.id === 'this' ? { ...each, labels: far.labels } : each)), 'this')[0]).toBe('far')
  })
})
