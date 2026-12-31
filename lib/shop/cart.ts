import { and, asc, eq, notExists, sql } from 'drizzle-orm'
import type { Locale } from '@/i18n/routing'
import type { Database } from '@/lib/db/open'
import { cartLines, carts, discountCodes, orderLines, orders, products } from '@/lib/db/schema'
import { nameIn } from './catalogue'
import { totalsOf, type Totals } from './totals'

export const MAX_COPIES = 99

export type CartLine = { productId: string; name: string; unitPriceCents: number; copies: number; lineCents: number }
export type Cart = Totals & {
  lines: CartLine[]
  copies: number
  discountCode: string | null
  expiredCode: string | null
  /** As in `cartStart`: it tells this purchase from the next one of the same browser. Null when there is no cart. */
  startedAt: Date | null
}

// A transaction reads and writes like the database it belongs to.
type Reader = Pick<Database, 'select'>

const isExpired = ({ expiresAt }: { expiresAt: Date | null }, now: Date) => expiresAt !== null && expiresAt <= now

/** The lines with today's prices, in the order they were added, and the discount in force. A code that expired counts for nothing. */
export function readCart(db: Reader, cartId: string, now: Date) {
  const lines = db
    .select({
      productId: products.id,
      nameIt: products.nameIt,
      nameEn: products.nameEn,
      unitPriceCents: products.priceCents,
      copies: cartLines.copies,
    })
    .from(cartLines)
    .innerJoin(products, eq(products.id, cartLines.productId))
    .where(eq(cartLines.cartId, cartId))
    // Two added in the same millisecond keep the order they arrived in.
    .orderBy(asc(cartLines.addedAt), sql`${cartLines}.rowid`)
    .all()
  const cart = db
    .select({ startedAt: carts.createdAt, code: discountCodes.code, percent: discountCodes.percent, expiresAt: discountCodes.expiresAt })
    .from(carts)
    .leftJoin(discountCodes, eq(discountCodes.code, carts.discountCode))
    .where(eq(carts.id, cartId))
    .get()
  const expired = cart !== undefined && isExpired(cart, now)
  return {
    lines,
    discountCode: expired ? null : (cart?.code ?? null),
    expiredCode: expired ? cart.code : null,
    startedAt: cart?.startedAt ?? null,
    totals: totalsOf(lines, expired ? 0 : (cart?.percent ?? 0)),
  }
}

export function getCart(db: Database, cartId: string | undefined, locale: Locale, now = new Date()): Cart {
  if (!cartId) return { lines: [], copies: 0, discountCode: null, expiredCode: null, startedAt: null, ...totalsOf([]) }
  const { lines, discountCode, expiredCode, startedAt, totals } = readCart(db, cartId, now)
  return {
    lines: lines.map((line) => ({
      productId: line.productId,
      name: nameIn(locale, line),
      unitPriceCents: line.unitPriceCents,
      copies: line.copies,
      lineCents: line.unitPriceCents * line.copies,
    })),
    copies: lines.reduce((sum, line) => sum + line.copies, 0),
    discountCode,
    expiredCode,
    startedAt,
    ...totals,
  }
}

/** The day the cart was started. Undefined before the first project goes in, and after the cart is paid for. */
export function cartStart(db: Database, cartId: string) {
  return db.select({ createdAt: carts.createdAt }).from(carts).where(eq(carts.id, cartId)).get()?.createdAt
}

export type AddRefusal = 'unknown' | 'full'

/** One more copy of the product. Null when it is added, otherwise why it isn't: no such product, or as many copies as a cart can hold. */
export function addToCart(db: Database, cartId: string, productId: string, now = new Date()): AddRefusal | null {
  return db.transaction(
    (tx) => {
      if (!tx.select({ id: products.id }).from(products).where(eq(products.id, productId)).get()) return 'unknown'
      const line = tx.select({ copies: cartLines.copies }).from(cartLines).where(lineIs(cartId, productId)).get()
      if (line && line.copies >= MAX_COPIES) return 'full'
      putInCart(tx, cartId, productId, 1, now)
      return null
    },
    { behavior: 'immediate' },
  )
}

/** One copy of each of these products that is on sale and not in the cart yet: those already there keep their copies. Says how many went in. */
export function addMissing(db: Database, cartId: string, productIds: string[], now = new Date()) {
  return db.transaction(
    (tx) => {
      const missing = productIds.filter(
        (id) => tx.select({ id: products.id }).from(products).where(eq(products.id, id)).get() && !tx.select({ copies: cartLines.copies }).from(cartLines).where(lineIs(cartId, id)).get(),
      )
      for (const id of missing) putInCart(tx, cartId, id, 1, now)
      return missing.length
    },
    { behavior: 'immediate' },
  )
}

function putInCart(tx: Pick<Database, 'select' | 'insert'>, cartId: string, productId: string, copies: number, now: Date) {
  // An emptied cart keeps its row, and the code on it: it starts again now.
  const linesInCart = tx.select({ id: cartLines.productId }).from(cartLines).where(eq(cartLines.cartId, cartId))
  tx.insert(carts)
    .values({ id: cartId, createdAt: now })
    .onConflictDoUpdate({ target: carts.id, set: { createdAt: now }, setWhere: notExists(linesInCart) })
    .run()
  tx.insert(cartLines)
    .values({ cartId, productId, copies, addedAt: now })
    .onConflictDoUpdate({
      target: [cartLines.cartId, cartLines.productId],
      set: { copies: sql`${cartLines.copies} + ${copies}` },
    })
    .run()
}

export type BuyAgainRefusal = 'unknown' | 'gone'

/**
 * Puts the projects of an order of this person in the cart again, with the copies of the order on top of those already
 * there, and says which ones stopped at the most a cart can hold. The cart always counts today's prices. Refused for an
 * order that isn't theirs, as if it didn't exist, and when none of its projects is on sale any more.
 */
export function buyAgain(
  db: Database,
  { userId, number, cartId }: { userId: string; number: number; cartId: string },
  now = new Date(),
): { ok: true; full: string[] } | { ok: false; reason: BuyAgainRefusal } {
  return db.transaction(
    (tx) => {
      const bought = tx
        .select({ productId: orderLines.productId, copies: orderLines.copies, onSale: products.id, inCart: cartLines.copies })
        .from(orders)
        .innerJoin(orderLines, eq(orderLines.orderNumber, orders.number))
        .leftJoin(products, eq(products.id, orderLines.productId))
        .leftJoin(cartLines, and(eq(cartLines.productId, orderLines.productId), eq(cartLines.cartId, cartId)))
        .where(and(eq(orders.number, number), eq(orders.userId, userId)))
        .orderBy(asc(orderLines.position))
        .all()
      if (bought.length === 0) return { ok: false, reason: 'unknown' }
      const lines = bought.filter(({ onSale }) => onSale !== null)
      if (lines.length === 0) return { ok: false, reason: 'gone' }
      for (const { productId, copies, inCart } of lines) {
        const added = Math.min(copies, MAX_COPIES - (inCart ?? 0))
        if (added > 0) putInCart(tx, cartId, productId, added, now)
      }
      return { ok: true, full: lines.filter(({ copies, inCart }) => copies + (inCart ?? 0) > MAX_COPIES).map(({ productId }) => productId) }
    },
    { behavior: 'immediate' },
  )
}

const lineIs = (cartId: string, productId: string) => and(eq(cartLines.cartId, cartId), eq(cartLines.productId, productId))

export function setCopies(db: Database, cartId: string, productId: string, copies: number) {
  db.update(cartLines).set({ copies }).where(lineIs(cartId, productId)).run()
}

export function removeFromCart(db: Database, cartId: string, productId: string) {
  db.delete(cartLines).where(lineIs(cartId, productId)).run()
}

export type CodeRefusal = 'unknown' | 'expired'

/** Puts a code on the cart in place of the one it had. Null when it is accepted, otherwise why it isn't. */
export function applyCode(db: Database, cartId: string, input: string, now = new Date()): CodeRefusal | null {
  const code = input.trim().toUpperCase()
  const found = db.select().from(discountCodes).where(eq(discountCodes.code, code)).get()
  if (!found) return 'unknown'
  if (isExpired(found, now)) return 'expired'
  db.update(carts).set({ discountCode: found.code }).where(eq(carts.id, cartId)).run()
  return null
}

export function removeCode(db: Database, cartId: string) {
  db.update(carts).set({ discountCode: null }).where(eq(carts.id, cartId)).run()
}
