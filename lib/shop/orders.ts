import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import { and, asc, count, desc, eq, inArray } from 'drizzle-orm'
import type { Locale } from '@/i18n/routing'
import { authSecret } from '@/lib/auth/secret'
import type { Database } from '@/lib/db/open'
import { user } from '@/lib/db/auth-schema'
import { carts, orderLines, orders } from '@/lib/db/schema'
import { readCart, type Cart, type CartLine } from './cart'
import { nameIn } from './catalogue'
import { testCard } from './payment'
import type { Totals } from './totals'

type Payment = {
  userId: string
  cartId: string
  cardNumber: string
  /** The total the person saw when they pressed the button. */
  expectedTotalCents: number
  /** The discount code on that page. */
  shownCode: string | null
  /** What `sealPage` gave that page. Without it a code that has expired counts for nothing. */
  pageSeal?: string | null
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
 * Goes out with the payment page and comes back with the payment: it says that the shop showed this total, with this code
 * still in force, for the purchase going on. Null without a code, so a page opened after the code expired has none.
 */
export function sealPage(cartId: string, { discountCode, totalCents, startedAt }: Pick<Cart, 'discountCode' | 'totalCents' | 'startedAt'>) {
  if (!discountCode) return null
  // The first word keeps it apart from anything else signed with the same secret.
  return createHmac('sha256', authSecret()).update(JSON.stringify(['payment-page', cartId, startedAt, discountCode, totalCents])).digest('hex')
}

function isSealed(seal: string | null | undefined, expected: string | null) {
  if (!seal || !expected) return false
  const [given, own] = [Buffer.from(seal), Buffer.from(expected)]
  return given.length === own.length && timingSafeEqual(given, own)
}

/** The cart as it is now. A code that has just expired still counts when the payment page was opened, and showed it, before. */
function cartToPay(db: Pick<Database, 'select'>, { cartId, expectedTotalCents, shownCode, pageSeal }: Payment, now: Date) {
  const cart = readCart(db, cartId, now)
  const { startedAt } = cart
  const wasOpen = cart.expiredCode === shownCode && isSealed(pageSeal, sealPage(cartId, { discountCode: shownCode, totalCents: expectedTotalCents, startedAt }))
  return wasOpen ? readCart(db, cartId, new Date(now.getTime() - LATE_PAYMENT_MS)) : cart
}

/**
 * Pays and turns the cart into an order, or refuses and leaves the cart as it was. All in one transaction that takes
 * the write lock first, so two requests at the same moment go one after the other.
 */
export function placeOrder(
  db: Database,
  payment: Payment,
  now = new Date(),
): { ok: true; orderNumber: number } | { ok: false; reason: PaymentRefusal } {
  const { userId, cartId, cardNumber, expectedTotalCents, paymentKey } = payment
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
      const { lines, discountCode, totals } = cartToPay(tx, payment, now)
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

/** Whether an order was paid a moment ago: the page says so once, not every time its address is opened again. */
export const justPaid = ({ createdAt }: Pick<Order, 'createdAt'>, now = new Date()) => now.getTime() - createdAt.getTime() < 2 * 60_000

function withLines(db: Database, found: (typeof orders.$inferSelect)[], locale: Locale): Order[] {
  const numbers = found.map(({ number }) => number)
  const lines = db.select().from(orderLines).where(inArray(orderLines.orderNumber, numbers)).orderBy(asc(orderLines.position)).all()
  const linesOf = Map.groupBy(lines, ({ orderNumber }) => orderNumber)
  return found.map((order) => {
    const own = linesOf.get(order.number) ?? []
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

const newestFirst = (db: Database, userId: string) =>
  db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt), desc(orders.number))

/** Everything the person has bought, the newest first. */
export function listOrders(db: Database, userId: string, locale: Locale): Order[] {
  return withLines(db, newestFirst(db, userId).all(), locale)
}

export const ORDERS_PER_PAGE = 50

/** One page of `listOrders`. `asked` comes from the address: past the last page it is the last, and what is no page is the first. */
export function listOrdersPage(db: Database, userId: string, locale: Locale, asked?: string) {
  const total = db.select({ total: count() }).from(orders).where(eq(orders.userId, userId)).get()?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / ORDERS_PER_PAGE))
  const page = asked && /^\d+$/.test(asked) ? Math.min(Math.max(Number(asked), 1), pages) : 1
  const found = newestFirst(db, userId).limit(ORDERS_PER_PAGE).offset((page - 1) * ORDERS_PER_PAGE).all()
  return { orders: withLines(db, found, locale), page, pages }
}

/** One order of this person. Undefined for a number that doesn't exist and for someone else's, with no way to tell them apart. */
export function getOrder(db: Database, userId: string, number: string, locale: Locale): Order | undefined {
  if (!/^\d{1,9}$/.test(number)) return undefined
  const found = db.select().from(orders).where(and(eq(orders.number, Number(number)), eq(orders.userId, userId))).all()
  return withLines(db, found, locale)[0]
}

export type BoughtProject = { productId: string; name: string; copies: number; newestCopies: number; orderNumbers: [number, ...number[]] }

/** Every project the person has bought, once each: the last bought first, its name as in its newest order, the copies of them all and of that one. */
export function listBoughtProjects(db: Database, userId: string, locale: Locale): BoughtProject[] {
  const lines = db
    .select({ orderNumber: orders.number, productId: orderLines.productId, nameIt: orderLines.nameIt, nameEn: orderLines.nameEn, copies: orderLines.copies })
    .from(orderLines)
    .innerJoin(orders, eq(orderLines.orderNumber, orders.number))
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), desc(orders.number), asc(orderLines.position))
    .all()
  const projects = new Map<string, BoughtProject>()
  for (const line of lines) {
    const project = projects.get(line.productId)
    if (project) {
      project.copies += line.copies
      project.orderNumbers.push(line.orderNumber)
    } else projects.set(line.productId, { productId: line.productId, name: nameIn(locale, line), copies: line.copies, newestCopies: line.copies, orderNumbers: [line.orderNumber] })
  }
  return [...projects.values()]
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

const amount = (cents: number, decimals: string) => `${Math.floor(cents / 100)}${decimals}${String(cents % 100).padStart(2, '0')}`
const cell = (text: string) => `"${text.replaceAll('"', '""')}"`

/**
 * An order of this person as a sheet: a row for each project and one for the total. Amounts are in euros, written as a
 * spreadsheet in that language reads numbers: in Italian the comma is for the decimals, so columns end with a semicolon.
 * Undefined as in `getOrder`.
 */
export function getOrderSheet(db: Database, userId: string, number: string, locale: Locale): string | undefined {
  const order = getOrder(db, userId, number, locale)
  if (!order) return undefined
  const [decimals, column] = locale === 'it' ? [',', ';'] : ['.', ',']
  const rows = order.lines.map((line) => [cell(line.name), line.copies, amount(line.unitPriceCents, decimals), amount(line.lineCents, decimals)])
  return [...rows, [cell(locale === 'it' ? 'Totale' : 'Total'), order.copies, '', amount(order.totalCents, decimals)]].map((row) => row.join(column)).join('\n')
}
