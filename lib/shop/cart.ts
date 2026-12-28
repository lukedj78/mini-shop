import { and, asc, eq, sql } from 'drizzle-orm'
import type { Locale } from '@/i18n/routing'
import type { Database } from '@/lib/db/open'
import { cartLines, carts, discountCodes, orderLines, products } from '@/lib/db/schema'
import { nameIn } from './catalogue'
import { totalsOf, type Totals } from './totals'

export const MAX_COPIES = 99

export type CartLine = { productId: string; name: string; unitPriceCents: number; copies: number; lineCents: number }
export type Cart = Totals & { lines: CartLine[]; copies: number; discountCode: string | null; expiredCode: string | null }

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
  const discount = db
    .select({ code: discountCodes.code, percent: discountCodes.percent, expiresAt: discountCodes.expiresAt })
    .from(carts)
    .innerJoin(discountCodes, eq(discountCodes.code, carts.discountCode))
    .where(eq(carts.id, cartId))
    .get()
  const expired = discount !== undefined && isExpired(discount, now)
  return {
    lines,
    discountCode: expired ? null : (discount?.code ?? null),
    expiredCode: expired ? discount.code : null,
    totals: totalsOf(lines, expired ? 0 : discount?.percent),
  }
}

export function getCart(db: Database, cartId: string | undefined, locale: Locale, now = new Date()): Cart {
  if (!cartId) return { lines: [], copies: 0, discountCode: null, expiredCode: null, ...totalsOf([]) }
  const { lines, discountCode, expiredCode, totals } = readCart(db, cartId, now)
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
    ...totals,
  }
}

/** The day the cart was started. Undefined before the first project goes in, and after the cart is paid for. */
export function cartStart(db: Database, cartId: string) {
  return db.select({ createdAt: carts.createdAt }).from(carts).where(eq(carts.id, cartId)).get()?.createdAt
}

/** One more copy of the product, up to the limit. False when there is no such product. */
export function addToCart(db: Database, cartId: string, productId: string, now = new Date()): boolean {
  return db.transaction(
    (tx) => {
      if (!tx.select({ id: products.id }).from(products).where(eq(products.id, productId)).get()) return false
      tx.insert(carts).values({ id: cartId, createdAt: now }).onConflictDoNothing().run()
      tx.insert(cartLines)
        .values({ cartId, productId, copies: 1, addedAt: now })
        .onConflictDoUpdate({
          target: [cartLines.cartId, cartLines.productId],
          set: { copies: sql`min(${cartLines.copies} + 1, ${MAX_COPIES})` },
        })
        .run()
      return true
    },
    { behavior: 'immediate' },
  )
}

/** Puts the projects of a past order back in the cart, with the same copies. What is no longer on sale is left out. */
export function addOrderToCart(db: Database, cartId: string, orderNumber: number, now = new Date()): number {
  return db.transaction(
    (tx) => {
      const lines = tx
        .select({ productId: products.id, copies: orderLines.copies })
        .from(orderLines)
        .innerJoin(products, eq(products.id, orderLines.productId))
        .where(eq(orderLines.orderNumber, orderNumber))
        .orderBy(asc(orderLines.position))
        .all()
      if (lines.length === 0) return 0
      tx.insert(carts).values({ id: cartId, createdAt: now }).onConflictDoNothing().run()
      for (const line of lines) {
        tx.insert(cartLines)
          .values({ cartId, ...line, addedAt: now })
          .onConflictDoUpdate({
            target: [cartLines.cartId, cartLines.productId],
            set: { copies: sql`min(${cartLines.copies} + ${line.copies}, ${MAX_COPIES})` },
          })
          .run()
      }
      return lines.length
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
