import { beforeEach, describe, expect, it } from 'vitest'
import { openDatabase, type Database } from '@/lib/db/open'
import { discountCodes } from '@/lib/db/schema'
import { addOrderToCart, addToCart, applyCode, cartStart, getCart, removeCode, removeFromCart, setCopies } from '@/lib/shop/cart'

const CART = 'cart-1'
const GEAR = 'ingranaggio-a-sedici-denti'
const KNOB = 'manopola-zigrinata'

describe('the cart', () => {
  let db: Database
  beforeEach(() => {
    db = openDatabase(':memory:')
  })

  it('adds a product, and once more adds one copy', () => {
    expect(addToCart(db, CART, GEAR)).toBe(true)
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

  it('has no starting day before anything is in it', () => {
    expect(cartStart(db, CART)).toBeUndefined()
  })

  it('stops at 99 copies', () => {
    addToCart(db, CART, GEAR)
    setCopies(db, CART, GEAR, 99)
    addToCart(db, CART, GEAR)
    expect(getCart(db, CART, 'it').copies).toBe(99)
    expect(() => setCopies(db, CART, GEAR, 100)).toThrow()
  })

  it('refuses a product that is not in the catalogue', () => {
    expect(addToCart(db, CART, 'drago')).toBe(false)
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

  it('takes a past order back, on top of what is there', () => {
    addOrderToCart(db, CART, 1001)
    const once = getCart(db, CART, 'it')
    expect(once.copies).toBeGreaterThan(0)
    expect(addOrderToCart(db, CART, 1001)).toBe(once.lines.length)
    expect(getCart(db, CART, 'it').copies).toBe(once.copies * 2)
    expect(addOrderToCart(db, CART, 9999)).toBe(0)
  })
})
