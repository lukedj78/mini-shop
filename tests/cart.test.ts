import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { openDatabase, type Database } from '@/lib/db/open'
import { discountCodes, orderLines, orders, products } from '@/lib/db/schema'
import { addMissing, addToCart, applyCode, buyAgain, cartStart, getCart, removeCode, removeFromCart, setCopies } from '@/lib/shop/cart'

const CART = 'cart-1'
const GEAR = 'ingranaggio-a-sedici-denti'
const KNOB = 'manopola-zigrinata'

describe('the cart', () => {
  let db: Database
  beforeEach(() => {
    db = openDatabase(':memory:')
  })

  it('adds a product, and once more adds one copy', () => {
    expect(addToCart(db, CART, GEAR)).toBeNull()
    addToCart(db, CART, KNOB)
    addToCart(db, CART, GEAR)
    const cart = getCart(db, CART, 'it')
    expect(cart.lines).toEqual([
      { productId: GEAR, name: 'Ingranaggio a sedici denti', unitPriceCents: 135, copies: 2, lineCents: 270 },
      { productId: KNOB, name: 'Manopola zigrinata', unitPriceCents: 65, copies: 1, lineCents: 65 },
    ])
    expect(cart).toMatchObject({ copies: 3, subtotalCents: 335, totalCents: 335 })
  })

  it('keeps the order of arrival, even within the same millisecond', () => {
    const now = new Date()
    for (const id of ['trottola', GEAR, KNOB]) addToCart(db, CART, id, now)
    expect(getCart(db, CART, 'it').lines.map(({ productId }) => productId)).toEqual(['trottola', GEAR, KNOB])
  })

  it('remembers the day it was started', () => {
    const start = new Date('2026-12-28T10:00:00Z')
    addToCart(db, CART, GEAR, start)
    addToCart(db, CART, KNOB, new Date('2026-12-30T10:00:00Z'))
    expect(cartStart(db, CART)).toEqual(start)
  })

  it('starts again on the day something goes into it after it was emptied, and keeps its code', () => {
    const first = new Date('2026-12-28T10:00:00Z')
    const again = new Date('2027-01-04T10:00:00Z')
    addToCart(db, CART, GEAR, first)
    applyCode(db, CART, 'MINI15', first)
    removeFromCart(db, CART, GEAR)
    addToCart(db, CART, KNOB, again)
    expect(cartStart(db, CART)).toEqual(again)
    expect(getCart(db, CART, 'it', again).discountCode).toBe('MINI15')
  })

  it('keeps its starting day while something is still in it', () => {
    const start = new Date('2026-12-28T10:00:00Z')
    addToCart(db, CART, GEAR, start)
    addToCart(db, CART, KNOB, new Date('2026-12-29T10:00:00Z'))
    removeFromCart(db, CART, GEAR)
    addToCart(db, CART, GEAR, new Date('2027-01-04T10:00:00Z'))
    expect(cartStart(db, CART)).toEqual(start)
  })

  it('has no starting day before anything is in it', () => {
    expect(cartStart(db, CART)).toBeUndefined()
  })

  it('stops at 99 copies, and says so', () => {
    addToCart(db, CART, GEAR)
    setCopies(db, CART, GEAR, 98)
    expect(addToCart(db, CART, GEAR)).not.toBe('full')
    expect(addToCart(db, CART, GEAR)).toBe('full')
    expect(getCart(db, CART, 'it').copies).toBe(99)
    expect(() => setCopies(db, CART, GEAR, 100)).toThrow()
  })

  it('refuses a product that is not in the catalogue', () => {
    expect(addToCart(db, CART, 'drago')).toBe('unknown')
    expect(getCart(db, CART, 'it').lines).toEqual([])
  })

  it('takes a product out and leaves other carts alone', () => {
    addToCart(db, CART, GEAR)
    addToCart(db, 'cart-2', GEAR)
    removeFromCart(db, CART, GEAR)
    expect(getCart(db, CART, 'it').lines).toEqual([])
    expect(getCart(db, 'cart-2', 'en').lines).toMatchObject([{ name: 'Sixteen-tooth gear', copies: 1 }])
  })

  it('takes a code whatever its capitals and the spaces around it', () => {
    addToCart(db, CART, GEAR)
    expect(applyCode(db, CART, '  mini15 ')).toBeNull()
    expect(getCart(db, CART, 'it')).toMatchObject({ discountCode: 'MINI15', discountPercent: 15, discountCents: 20, totalCents: 115 })
    removeCode(db, CART)
    expect(getCart(db, CART, 'it')).toMatchObject({ discountCode: null, discountCents: 0, totalCents: 135 })
  })

  it('refuses unknown and expired codes, and keeps the one in force', () => {
    addToCart(db, CART, GEAR)
    applyCode(db, CART, 'MINI15')
    expect(applyCode(db, CART, 'NIENTE')).toBe('unknown')
    expect(applyCode(db, CART, 'ESTATE20')).toBe('expired')
    expect(getCart(db, CART, 'it').discountCode).toBe('MINI15')
  })

  it('refuses a code from the very moment it expires', () => {
    const end = new Date('2027-01-31T23:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 10, expiresAt: end }).run()
    addToCart(db, CART, GEAR)
    expect(applyCode(db, CART, 'GENNAIO', end)).toBe('expired')
    expect(applyCode(db, CART, 'GENNAIO', new Date(end.getTime() - 1))).toBeNull()
  })

  it('has one code at a time', () => {
    db.insert(discountCodes).values({ code: 'DIECI', percent: 10 }).run()
    addToCart(db, CART, GEAR)
    applyCode(db, CART, 'MINI15')
    applyCode(db, CART, 'DIECI')
    expect(getCart(db, CART, 'it')).toMatchObject({ discountCode: 'DIECI', discountPercent: 10 })
  })
})

describe('adding several projects at once', () => {
  it('puts in one copy of what is on sale and missing, and leaves the rest as it is', () => {
    const db = openDatabase(':memory:')
    const inCart = () => getCart(db, CART, 'it').lines.map(({ productId, copies }) => [productId, copies])
    addToCart(db, CART, KNOB)
    setCopies(db, CART, KNOB, 4)
    applyCode(db, CART, 'MINI15')
    expect(addMissing(db, CART, [GEAR, KNOB, 'nothing'])).toBe(1)
    expect(inCart()).toEqual([[KNOB, 4], [GEAR, 1]])
    expect(getCart(db, CART, 'it').discountCode).toBe('MINI15')
    expect(addMissing(db, CART, [GEAR, KNOB])).toBe(0)
    expect(inCart()).toEqual([[KNOB, 4], [GEAR, 1]])
  })
})

describe('buying an order again', () => {
  const ADA = 'demo-ada'
  const ROCKET = 'razzo-da-scrivania'
  let db: Database
  const again = (changes: Partial<Parameters<typeof buyAgain>[1]> = {}) => buyAgain(db, { userId: ADA, number: 1001, cartId: CART, ...changes })
  const inCart = () => getCart(db, CART, 'it').lines.map(({ productId, copies }) => [productId, copies])
  const line = (position: number, productId: string, copies: number) =>
    db.insert(orderLines).values({ orderNumber: 1001, position, productId, nameIt: productId, nameEn: productId, unitPriceCents: 1, copies }).run()

  beforeEach(() => {
    db = openDatabase(':memory:')
    db.delete(orderLines).where(eq(orderLines.orderNumber, 1001)).run()
    line(1, ROCKET, 2)
    line(2, KNOB, 7)
  })

  it('puts every project back with its copies, in the order it was bought, at the prices of today', () => {
    db.update(products).set({ priceCents: 500 }).where(eq(products.id, ROCKET)).run()
    expect(again()).toEqual({ ok: true, full: [] })
    expect(inCart()).toEqual([[ROCKET, 2], [KNOB, 7]])
    expect(getCart(db, CART, 'it').lines[0]).toMatchObject({ unitPriceCents: 500, lineCents: 1000 })
  })

  it('adds to what is in the cart, and keeps its code', () => {
    addToCart(db, CART, KNOB)
    applyCode(db, CART, 'MINI15')
    again()
    again()
    expect(inCart()).toEqual([[KNOB, 15], [ROCKET, 4]])
    expect(getCart(db, CART, 'it').discountCode).toBe('MINI15')
  })

  it('does not bring back the code of the order', () => {
    db.update(orders).set({ discountCode: 'MINI15', discountPercent: 15 }).where(eq(orders.number, 1001)).run()
    again()
    expect(getCart(db, CART, 'it')).toMatchObject({ discountCode: null, discountCents: 0 })
  })

  it('stops at 99 copies, and names only what did not all fit', () => {
    for (const id of [KNOB, ROCKET]) addToCart(db, CART, id)
    setCopies(db, CART, KNOB, 93)
    setCopies(db, CART, ROCKET, 97)
    expect(again()).toEqual({ ok: true, full: [KNOB] })
    expect(inCart()).toEqual([[KNOB, 99], [ROCKET, 99]])
    expect(again()).toEqual({ ok: true, full: [ROCKET, KNOB] })
    expect(inCart()).toEqual([[KNOB, 99], [ROCKET, 99]])
  })

  it('leaves out what is no longer on sale, and is refused when nothing is', () => {
    db.delete(products).where(eq(products.id, ROCKET)).run()
    expect(again()).toEqual({ ok: true, full: [] })
    expect(inCart()).toEqual([[KNOB, 7]])
    removeFromCart(db, CART, KNOB)
    db.delete(products).where(eq(products.id, KNOB)).run()
    expect(again()).toEqual({ ok: false, reason: 'gone' })
    expect(inCart()).toEqual([])
  })

  it("does not know another person's order, nor one that does not exist", () => {
    for (const changes of [{ userId: 'demo-grace' }, { number: 9999 }]) expect(again(changes)).toEqual({ ok: false, reason: 'unknown' })
    expect(inCart()).toEqual([])
  })
})
