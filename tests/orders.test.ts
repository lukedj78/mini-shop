import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { openDatabase, type Database } from '@/lib/db/open'
import { discountCodes, orders, products } from '@/lib/db/schema'
import { addToCart, applyCode, getCart, removeFromCart, setCopies } from '@/lib/shop/cart'
import { getOrder, getOrderFile, getOrderSheet, getReceipt, justPaid, listBoughtProjects, listOrders, listOrdersPage, placeOrder, sealPage } from '@/lib/shop/orders'

// The real one is a file beside the database, and the one of the tests is in memory.
vi.mock('@/lib/auth/secret', () => ({ authSecret: () => 'the secret of the tests' }))

const CART = 'cart-1'
const GEAR = 'ingranaggio-a-sedici-denti'
const HOLDER = 'portapenne-esagonale'
const KNOB = 'manopola-zigrinata'
const ADA = 'demo-ada'
const GRACE = 'demo-grace'
const GOOD = '4242 4242 4242 4242'
const DECLINED = '4000 0000 0000 0002'

describe('paying', () => {
  let db: Database
  const pay = (changes: Partial<Parameters<typeof placeOrder>[1]> = {}) =>
    placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 939, shownCode: 'MINI15', paymentKey: 'key-1', ...changes })
  const orderCount = () => db.select().from(orders).all().length

  beforeEach(() => {
    db = openDatabase(':memory:')
    for (const [id, copies] of [[GEAR, 3], [HOLDER, 1], [KNOB, 7]] as const) {
      addToCart(db, CART, id)
      setCopies(db, CART, id, copies)
    }
    applyCode(db, CART, 'MINI15')
  })

  it('makes an order for what was in the cart, and empties it', () => {
    expect(pay()).toEqual({ ok: true, orderNumber: 1003 })
    expect(getOrder(db, ADA, '1003', 'en')).toMatchObject({
      subtotalCents: 1105,
      discountPercent: 15,
      discountCents: 166,
      totalCents: 939,
      copies: 11,
      lines: [
        { name: 'Sixteen-tooth gear', copies: 3, lineCents: 405 },
        { name: 'Hexagonal pen holder', copies: 1, lineCents: 245 },
        { name: 'Knurled knob', copies: 7, lineCents: 455 },
      ],
    })
    expect(getCart(db, CART, 'it')).toMatchObject({ lines: [], discountCode: null })
  })

  it('is announced only in the first two minutes', () => {
    const createdAt = new Date('2026-12-28T10:00:00Z')
    expect(justPaid({ createdAt }, new Date('2026-12-28T10:01:00Z'))).toBe(true)
    expect(justPaid({ createdAt }, new Date('2026-12-28T10:02:00Z'))).toBe(false)
  })

  it('gives the payment a reference of four digits', () => {
    pay()
    expect(String(getReceipt(db, ADA, '1003', 'it')?.reference)).toMatch(/^\d{4}$/)
    expect(getReceipt(db, ADA, '1001', 'it')?.reference).toBeNull()
  })

  // Orders that already hold a reference, as after a long time in business.
  const holdReferences = (first: number, last: number) =>
    db.transaction((tx) => {
      const paid = { userId: GRACE, subtotalCents: 0, discountPercent: 0, discountCents: 0, totalCents: 0, createdAt: new Date() }
      for (let reference = first; reference <= last; reference++) tx.insert(orders).values({ ...paid, paymentKey: `old-${reference}`, reference }).run()
    })
  const payAgain = (attempt: number) => {
    addToCart(db, CART, GEAR)
    return pay({ expectedTotalCents: 135, paymentKey: `again-${attempt}` })
  }

  it('goes through when many references are already taken', () => {
    holdReferences(1000, 5499)
    expect(pay().ok).toBe(true)
    for (let attempt = 0; attempt < 40; attempt++) expect(payAgain(attempt).ok).toBe(true)
  })

  it('finds the last reference that is free', () => {
    holdReferences(1000, 4320)
    holdReferences(4322, 9999)
    const paid = pay()
    expect(getReceipt(db, ADA, String(paid.ok && paid.orderNumber), 'it')?.reference).toBe(4321)
  })

  it('goes on with five digits when those of four are all taken', () => {
    holdReferences(1000, 9999)
    const paid = pay()
    expect(paid.ok).toBe(true)
    expect(String(getReceipt(db, ADA, String(paid.ok && paid.orderNumber), 'it')?.reference)).toMatch(/^\d{5}$/)
    expect(payAgain(1).ok).toBe(true)
  })

  it('keeps the discount of a code that expires while the payment is open, for half an hour', () => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    const before = new Date(end.getTime() - 1)
    expect(applyCode(db, CART, 'GENNAIO', before)).toBeNull()
    // The page of the payment, opened just before.
    const shown = getCart(db, CART, 'it', before)
    expect(shown).toMatchObject({ discountCode: 'GENNAIO', totalCents: 884 })
    const pageSeal = sealPage(CART, shown)
    const late = (minutes: number, changes = {}) =>
      placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 884, shownCode: 'GENNAIO', pageSeal, paymentKey: 'key-1', ...changes }, new Date(end.getTime() + minutes * 60_000))
    expect(late(0, { cardNumber: DECLINED })).toEqual({ ok: false, reason: 'cardDeclined' })
    expect(late(30)).toEqual({ ok: false, reason: 'totalChanged' })
    const paid = late(29)
    expect(paid.ok).toBe(true)
    expect(getOrder(db, ADA, String(paid.ok && paid.orderNumber), 'it')).toMatchObject({ discountPercent: 20, discountCents: 221, totalCents: 884 })
  })

  it('does not count a code that expired in the cart before the payment was opened', () => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    applyCode(db, CART, 'GENNAIO', new Date(end.getTime() - 1))
    expect(getCart(db, CART, 'it', end)).toMatchObject({ discountCode: null, expiredCode: 'GENNAIO', discountCents: 0, totalCents: 1105 })
    const paid = placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 1105, shownCode: null, paymentKey: 'key-1' }, end)
    expect(getOrder(db, ADA, String(paid.ok && paid.orderNumber), 'it')).toMatchObject({ discountPercent: 0, totalCents: 1105 })
  })

  it('asks the full price for an expired code when the payment was not opened in time', () => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    applyCode(db, CART, 'GENNAIO', new Date(end.getTime() - 1))
    const opened = getCart(db, CART, 'it', end)
    const paid = placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 884, shownCode: 'GENNAIO', paymentKey: 'key-1' }, end)
    expect(paid).toEqual({ ok: false, reason: 'totalChanged' })
    expect(orderCount()).toBe(2)
    expect(sealPage(CART, opened)).toBeNull()
  })

  it('keeps the discount only for the cart, the code and the total of the page that was opened', () => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    applyCode(db, CART, 'GENNAIO', new Date(end.getTime() - 1))
    const shown = getCart(db, CART, 'it', new Date(end.getTime() - 1))
    const late = (pageSeal: string | null) =>
      placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 884, shownCode: 'GENNAIO', pageSeal, paymentKey: 'key-1' }, end)
    const others = [sealPage('cart-2', shown), sealPage(CART, { ...shown, discountCode: 'MINI15' }), sealPage(CART, { ...shown, totalCents: 939 }), null, '', 'è'.repeat(64)]
    for (const seal of others) expect(late(seal)).toEqual({ ok: false, reason: 'totalChanged' })
    expect(late(sealPage(CART, shown)).ok).toBe(true)
  })

  it.each([
    ['paid for', () => placeOrder(db, { userId: ADA, cartId: 'cart-2', cardNumber: GOOD, expectedTotalCents: 108, shownCode: 'GENNAIO', paymentKey: 'key-1' }, new Date('2026-01-31T12:01:00Z'))],
    ['emptied', () => removeFromCart(db, 'cart-2', GEAR)],
  ])('asks the full price for a new purchase when the page of a cart since %s is still open', (_case, finish) => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    const fill = (now: Date) => {
      addToCart(db, 'cart-2', GEAR, now)
      applyCode(db, 'cart-2', 'GENNAIO', now)
    }
    fill(new Date('2026-01-31T12:00:00Z'))
    const pageSeal = sealPage('cart-2', getCart(db, 'cart-2', 'it', new Date('2026-01-31T12:00:00Z')))
    finish()
    fill(new Date('2026-01-31T12:02:00Z'))
    const before = orderCount()
    const late = placeOrder(db, { userId: ADA, cartId: 'cart-2', cardNumber: GOOD, expectedTotalCents: 108, shownCode: 'GENNAIO', pageSeal, paymentKey: 'key-2' }, end)
    expect(late).toEqual({ ok: false, reason: 'totalChanged' })
    expect(orderCount()).toBe(before)
  })

  it('does not take a full price for a discounted one when a changed cart happens to cost the same', () => {
    const end = new Date('2026-02-01T00:00:00Z')
    db.insert(discountCodes).values({ code: 'GENNAIO', percent: 20, expiresAt: end }).run()
    const cartId = 'cart-2'
    addToCart(db, cartId, GEAR)
    setCopies(db, cartId, GEAR, 4)
    applyCode(db, cartId, 'GENNAIO', new Date(end.getTime() - 1))
    const { totalCents } = getCart(db, cartId, 'it', end)
    // In another tab. Five with the discount cost as much as four without.
    setCopies(db, cartId, GEAR, 5)
    const paid = placeOrder(db, { userId: ADA, cartId, cardNumber: GOOD, expectedTotalCents: totalCents, shownCode: null, paymentKey: 'key-1' }, end)
    expect(paid).toEqual({ ok: false, reason: 'totalChanged' })
  })

  it('takes the card number however it is spaced', () => {
    expect(pay({ cardNumber: ' 4242-42424242 4242' }).ok).toBe(true)
  })

  it.each([
    ['a declined card', { cardNumber: DECLINED }, 'cardDeclined'],
    ['any other number', { cardNumber: '5555 5555 5555 4444' }, 'cardInvalid'],
    ['no number', { cardNumber: '' }, 'cardInvalid'],
    ['a total that is not the one shown', { expectedTotalCents: 938 }, 'totalChanged'],
    ['an empty cart', { cartId: 'nobody' }, 'emptyCart'],
  ] as const)('refuses %s, with no order and the cart as it was', (_case, changes, reason) => {
    const before = getCart(db, CART, 'it')
    expect(pay(changes)).toEqual({ ok: false, reason })
    expect(orderCount()).toBe(2)
    expect(getCart(db, CART, 'it')).toEqual(before)
  })

  it('refuses when a price changes after the page was shown', () => {
    db.update(products).set({ priceCents: 295 }).where(eq(products.id, HOLDER)).run()
    expect(pay()).toEqual({ ok: false, reason: 'totalChanged' })
    expect(pay({ expectedTotalCents: 982 }).ok).toBe(true)
  })

  it('makes one order when the same payment arrives twice', () => {
    expect(pay()).toEqual(pay())
    expect(orderCount()).toBe(3)
  })

  it('makes one order when two tabs pay for the same cart', () => {
    expect(pay().ok).toBe(true)
    expect(pay({ paymentKey: 'key-2' })).toEqual({ ok: false, reason: 'emptyCart' })
    expect(orderCount()).toBe(3)
  })

  it('does not take a payment of someone else for its own', () => {
    pay()
    expect(pay({ userId: GRACE })).toEqual({ ok: false, reason: 'emptyCart' })
  })
})

describe('the orders', () => {
  let db: Database
  beforeEach(() => {
    db = openDatabase(':memory:')
    addToCart(db, CART, GEAR)
    placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 135, shownCode: null, paymentKey: 'key-1' }, new Date('2026-12-28'))
  })

  it('are listed from the newest, only those of the person', () => {
    expect(listOrders(db, ADA, 'it').map(({ number }) => number)).toEqual([1003, 1001])
    expect(listOrders(db, GRACE, 'it').map(({ number }) => number)).toEqual([1002])
    expect(listOrders(db, 'nobody', 'it')).toEqual([])
  })

  it('are all listed, however many they are', () => {
    const paid = { userId: ADA, subtotalCents: 135, discountPercent: 0, discountCents: 0, totalCents: 135, createdAt: new Date('2026-12-28') }
    db.insert(orders).values(Array.from({ length: 25 }, (_, index) => ({ ...paid, paymentKey: `more-${index}` }))).run()
    const numbers = listOrders(db, ADA, 'it').map(({ number }) => number)
    expect(numbers).toEqual([...Array.from({ length: 26 }, (_, index) => 1028 - index), 1001])
  })

  it('come fifty to a page, each one once, with their own projects', () => {
    const paid = { userId: ADA, subtotalCents: 135, discountPercent: 0, discountCents: 0, totalCents: 135, createdAt: new Date('2026-12-28') }
    db.insert(orders).values(Array.from({ length: 98 }, (_, index) => ({ ...paid, paymentKey: `more-${index}` }))).run()
    const pages = (asked?: string) => listOrdersPage(db, ADA, 'it', asked)
    expect(pages()).toMatchObject({ page: 1, pages: 2 })
    expect(['1', '2'].flatMap((asked) => pages(asked).orders)).toEqual(listOrders(db, ADA, 'it'))
    expect(pages('2').orders).toHaveLength(50)
    expect(pages('2').orders.at(-1)).toMatchObject({ number: 1001, copies: 1, lines: [{ name: 'Razzo da scrivania' }] })
    db.insert(orders).values({ ...paid, paymentKey: 'one-more' }).run()
    expect(pages('3')).toMatchObject({ page: 3, pages: 3, orders: [{ number: 1001 }] })
    expect(listOrdersPage(db, 'nobody', 'it', '2')).toEqual({ orders: [], page: 1, pages: 1 })
  })

  it('keep the names and prices of that day when the catalogue changes', () => {
    db.update(products).set({ priceCents: 999, nameIt: 'Altro' }).run()
    expect(getOrder(db, ADA, '1003', 'it')).toMatchObject({ totalCents: 135, lines: [{ name: 'Ingranaggio a sedici denti', unitPriceCents: 135 }] })
  })

  it('come out as a sheet, in the language asked for', () => {
    expect(getOrderSheet(db, ADA, '1001', 'it')).toBe('"Razzo da scrivania";1;2,15;2,15\n"Totale";1;;2,15')
    expect(getOrderSheet(db, GRACE, '1002', 'en')).toBe('"Spiral vase",2,3.90,7.80\n"Total",2,,7.80')
    expect(getOrderSheet(db, ADA, '9999', 'it')).toBeUndefined()
  })

  it('come out as a sheet that ends with the total paid, after the discount', () => {
    addToCart(db, CART, 'vaso-a-spirale')
    setCopies(db, CART, 'vaso-a-spirale', 2)
    addToCart(db, CART, 'trottola')
    applyCode(db, CART, 'MINI15')
    expect(placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 693, shownCode: 'MINI15', paymentKey: 'key-2' })).toEqual({ ok: true, orderNumber: 1004 })
    expect(getOrderSheet(db, ADA, '1004', 'it')).toBe('"Vaso a spirale";2;3,90;7,80\n"Trottola";1;0,35;0,35\n"Totale";3;;6,93')
    expect(getOrderSheet(db, ADA, '1004', 'en')).toBe('"Spiral vase",2,3.90,7.80\n"Spinning top",1,0.35,0.35\n"Total",3,,6.93')
  })

  it('come out as a sheet only for who bought them', () => {
    expect(getOrderSheet(db, ADA, '1002', 'it')).toBeUndefined()
    expect(getOrderSheet(db, GRACE, '1001', 'it')).toBeUndefined()
  })

  it('have a receipt with the name of who paid', () => {
    expect(getReceipt(db, ADA, '1003', 'it')).toMatchObject({ number: 1003, buyer: 'Ada', totalCents: 135, lines: [{ name: 'Ingranaggio a sedici denti', copies: 1 }] })
    expect(getReceipt(db, ADA, '9999', 'it')).toBeUndefined()
  })

  it('have a receipt only for who bought them, like the order itself', () => {
    expect(getReceipt(db, GRACE, '1003', 'it')).toBeUndefined()
    expect(getReceipt(db, ADA, '1002', 'it')).toBeUndefined()
    expect(getReceipt(db, GRACE, '1002', 'it')).toMatchObject({ number: 1002, buyer: 'Grace' })
  })

  it('answer the same for a number of someone else and one that does not exist', () => {
    for (const number of ['1002', '9999', 'abc', '1003.0', '-1', '']) expect(getOrder(db, ADA, number, 'it'), number).toBeUndefined()
  })

  it('give the file of a bought project only to who bought it', () => {
    expect(getOrderFile(db, ADA, '1003', GEAR, 'it')).toEqual({ orderNumber: 1003, name: 'Ingranaggio a sedici denti', copies: 1 })
    expect(getOrderFile(db, ADA, '1003', KNOB, 'it')).toBeUndefined()
    expect(getOrderFile(db, GRACE, '1003', GEAR, 'it')).toBeUndefined()
  })

  it('give the file of every project bought together', () => {
    addToCart(db, CART, GEAR)
    addToCart(db, CART, KNOB)
    setCopies(db, CART, KNOB, 7)
    addToCart(db, CART, HOLDER)
    expect(placeOrder(db, { userId: ADA, cartId: CART, cardNumber: GOOD, expectedTotalCents: 835, shownCode: null, paymentKey: 'key-2' })).toEqual({ ok: true, orderNumber: 1004 })
    expect(getOrderFile(db, ADA, '1004', GEAR, 'it')).toEqual({ orderNumber: 1004, name: 'Ingranaggio a sedici denti', copies: 1 })
    expect(getOrderFile(db, ADA, '1004', KNOB, 'it')).toEqual({ orderNumber: 1004, name: 'Manopola zigrinata', copies: 7 })
    expect(getOrderFile(db, ADA, '1004', HOLDER, 'en')).toEqual({ orderNumber: 1004, name: 'Hexagonal pen holder', copies: 1 })
  })
})

describe('the projects a person has bought', () => {
  const ROCKET = 'razzo-da-scrivania'
  const SPINNER = 'trottola'
  let db: Database
  let paid = 0
  const buy = (userId: string, ...lines: [string, number][]) => {
    for (const [id, copies] of lines) {
      addToCart(db, CART, id)
      setCopies(db, CART, id, copies)
    }
    const { totalCents } = getCart(db, CART, 'it')
    const order = placeOrder(db, { userId, cartId: CART, cardNumber: GOOD, expectedTotalCents: totalCents, shownCode: null, paymentKey: `bought-${++paid}` })
    if (!order.ok) throw new Error('not paid')
    return order.orderNumber
  }

  beforeEach(() => {
    db = openDatabase(':memory:')
    db.delete(orders).run()
  })

  it('are there once each, the last bought first, with the copies of all their orders', () => {
    const first = buy(ADA, [ROCKET, 1], [SPINNER, 2])
    const second = buy(ADA, [GEAR, 3], [ROCKET, 4])
    expect(listBoughtProjects(db, ADA, 'en')).toEqual([
      { productId: GEAR, name: 'Sixteen-tooth gear', copies: 3, newestCopies: 3, orderNumbers: [second] },
      { productId: ROCKET, name: 'Desk rocket', copies: 5, newestCopies: 4, orderNumbers: [second, first] },
      { productId: SPINNER, name: 'Spinning top', copies: 2, newestCopies: 2, orderNumbers: [first] },
    ])
  })

  it('are only those of this person', () => {
    buy(ADA, [ROCKET, 1])
    const hers = buy(GRACE, [ROCKET, 2])
    expect(listBoughtProjects(db, GRACE, 'it')).toMatchObject([{ productId: ROCKET, copies: 2, orderNumbers: [hers] }])
    expect(listBoughtProjects(db, 'nobody', 'it')).toEqual([])
  })

  it('stay when the shop no longer sells them', () => {
    const number = buy(ADA, [ROCKET, 1])
    db.run('pragma foreign_keys = off')
    db.delete(products).where(eq(products.id, ROCKET)).run()
    expect(listBoughtProjects(db, ADA, 'it')).toMatchObject([{ productId: ROCKET, name: 'Razzo da scrivania', orderNumbers: [number] }])
  })
})
