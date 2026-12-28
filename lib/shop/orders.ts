import { randomInt } from 'node:crypto'
import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import type { Locale } from '@/i18n/routing'
import type { Database } from '@/lib/db/open'
import { user } from '@/lib/db/auth-schema'
import { carts, orderLines, orders } from '@/lib/db/schema'
import { readCart, type CartLine } from './cart'
import { nameIn } from './catalogue'
import { testCard } from './payment'
import type { Totals } from './totals'

type Payment = {
  userId: string
  cartId: string
  cardNumber: string
  /** The total the person saw when they pressed the button. */
  expectedTotalCents: number
  /** Names this attempt: sent twice, it still makes one order. */
  paymentKey: string
}

export type PaymentRefusal = 'cardInvalid' | 'cardDeclined' | 'totalChanged' | 'emptyCart'

/** A number that no other order has: four digits, easy to read out loud, and one more only when those are all taken. */
function newReference(db: Pick<Database, 'select'>) {
  const taken = new Set(db.select({ reference: orders.reference }).from(orders).all().map(({ reference }) => reference))
  for (let least = 1000; ; least *= 10) {
    const free = Array.from({ length: 9 * least }, (_, index) => least + index).filter((reference) => !taken.has(reference))
    if (free.length > 0) return free[randomInt(free.length)]
  }
}

/** Who had the payment page open when their code expired has this long to finish. */
const LATE_PAYMENT_MS = 30 * 60 * 1000

/**
 * The cart as it is now. A total that only holds with a code that has just expired is the one of a page opened before,
 * so that code still counts.
 */
function cartToPay(db: Pick<Database, 'select'>, cartId: string, expectedTotalCents: number, now: Date) {
  const cart = readCart(db, cartId, now)
  if (!cart.expiredCode || cart.totals.totalCents === expectedTotalCents) return cart
  const before = readCart(db, cartId, new Date(now.getTime() - LATE_PAYMENT_MS))
  return before.totals.totalCents === expectedTotalCents ? before : cart
}

/**
 * Pays and turns the cart into an order, or refuses and leaves the cart as it was. All in one transaction that takes
 * the write lock first, so two requests at the same moment go one after the other.
 */
export function placeOrder(
  db: Database,
  { userId, cartId, cardNumber, expectedTotalCents, paymentKey }: Payment,
  now = new Date(),
): { ok: true; orderNumber: number } | { ok: false; reason: PaymentRefusal } {
  return db.transaction(
    (tx) => {
      const done = tx
        .select({ number: orders.number })
        .from(orders)
        .where(and(eq(orders.userId, userId), eq(orders.paymentKey, paymentKey)))
        .get()
      if (done) return { ok: true, orderNumber: done.number }

      const card = testCard(cardNumber)
      if (!card) return { ok: false, reason: 'cardInvalid' }
      const { lines, discountCode, totals } = cartToPay(tx, cartId, expectedTotalCents, now)
      if (lines.length === 0) return { ok: false, reason: 'emptyCart' }
      if (totals.totalCents !== expectedTotalCents) return { ok: false, reason: 'totalChanged' }
      if (!card.accepted) return { ok: false, reason: 'cardDeclined' }

      const { number } = tx
        .insert(orders)
        .values({ userId, paymentKey, reference: newReference(tx), discountCode, ...totals, createdAt: now })
        .returning({ number: orders.number })
        .get()
      tx.insert(orderLines)
        .values(lines.map((line, index) => ({ orderNumber: number, position: index + 1, ...line })))
        .run()
      // Its lines and its discount go with it.
      tx.delete(carts).where(eq(carts.id, cartId)).run()
      return { ok: true, orderNumber: number }
    },
    { behavior: 'immediate' },
  )
}

export type Order = Totals & { number: number; createdAt: Date; lines: CartLine[]; copies: number }

function withLines(db: Database, found: (typeof orders.$inferSelect)[], locale: Locale): Order[] {
  const numbers = found.map(({ number }) => number)
  const lines = db.select().from(orderLines).where(inArray(orderLines.orderNumber, numbers)).orderBy(asc(orderLines.position)).all()
  return found.map((order) => {
    const own = lines.filter(({ orderNumber }) => orderNumber === order.number)
    return {
      number: order.number,
      createdAt: order.createdAt,
      subtotalCents: order.subtotalCents,
      discountPercent: order.discountPercent,
      discountCents: order.discountCents,
      totalCents: order.totalCents,
      copies: own.reduce((sum, { copies }) => sum + copies, 0),
      lines: own.map((line) => ({
        productId: line.productId,
        name: nameIn(locale, line),
        unitPriceCents: line.unitPriceCents,
        copies: line.copies,
        lineCents: line.unitPriceCents * line.copies,
      })),
    }
  })
}

/** Everything the person has bought, the newest first. */
export function listOrders(db: Database, userId: string, locale: Locale): Order[] {
  const found = db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt), desc(orders.number)).all()
  return withLines(db, found, locale)
}

/** One order of this person. Undefined for a number that doesn't exist and for someone else's, with no way to tell them apart. */
export function getOrder(db: Database, userId: string, number: string, locale: Locale): Order | undefined {
  if (!/^\d{1,9}$/.test(number)) return undefined
  const found = db.select().from(orders).where(and(eq(orders.number, Number(number)), eq(orders.userId, userId))).all()
  return withLines(db, found, locale)[0]
}

/** What the sample file of one bought project says, read without the rest of the order. Undefined when there is none for this person. */
export function getOrderFile(db: Database, userId: string, number: string, productId: string, locale: Locale) {
  if (!/^\d{1,9}$/.test(number)) return undefined
  const line = db
    .select({ orderNumber: orders.number, nameIt: orderLines.nameIt, nameEn: orderLines.nameEn, copies: orderLines.copies })
    .from(orders)
    .innerJoin(orderLines, eq(orderLines.orderNumber, orders.number))
    .where(and(eq(orders.number, Number(number)), eq(orders.userId, userId), eq(orderLines.productId, productId)))
    .get()
  return line && { orderNumber: line.orderNumber, name: nameIn(locale, line), copies: line.copies }
}

export type Receipt = Order & { buyer: string; reference: number | null }

/** An order of this person with their name on it. Undefined for a number that doesn't exist and for someone else's, as in `getOrder`. */
export function getReceipt(db: Database, userId: string, number: string, locale: Locale): Receipt | undefined {
  if (!/^\d{1,9}$/.test(number)) return undefined
  const found = db
    .select({ order: orders, buyer: user.name })
    .from(orders)
    .innerJoin(user, eq(user.id, orders.userId))
    .where(and(eq(orders.number, Number(number)), eq(orders.userId, userId)))
    .get()
  const [order] = found ? withLines(db, [found.order], locale) : []
  return found && order && { ...order, buyer: found.buyer, reference: found.order.reference }
}
