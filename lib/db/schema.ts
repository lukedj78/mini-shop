import { sql } from 'drizzle-orm'
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { user } from './auth-schema'

// Every amount is a whole number of euro cents, VAT included.

/** What a project is for: the page doesn't show it, it finds the projects like another. */
export type Label = 'home' | 'desk' | 'decoration' | 'game' | 'mechanics'

export const products = sqliteTable('products', {
  id: text().primaryKey(),
  nameIt: text().notNull(),
  nameEn: text().notNull(),
  descriptionIt: text().notNull(),
  descriptionEn: text().notNull(),
  printMinutes: integer().notNull(),
  priceCents: integer().notNull(),
  position: integer().notNull(),
  labels: text({ mode: 'json' }).$type<Label[]>().notNull().default([]),
})

export const discountCodes = sqliteTable('discount_codes', {
  /** In capitals. */
  code: text().primaryKey(),
  percent: integer().notNull(),
  /** Null: it never expires. */
  expiresAt: integer({ mode: 'timestamp_ms' }),
})

export const carts = sqliteTable('carts', {
  /** Random and kept in a cookie: whoever has it has the cart. */
  id: text().primaryKey(),
  discountCode: text().references(() => discountCodes.code),
  createdAt: integer({ mode: 'timestamp_ms' }).notNull(),
})

export const cartLines = sqliteTable(
  'cart_lines',
  {
    cartId: text()
      .notNull()
      .references(() => carts.id, { onDelete: 'cascade' }),
    productId: text()
      .notNull()
      .references(() => products.id),
    copies: integer().notNull(),
    addedAt: integer({ mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.cartId, table.productId] }), check('cart_lines_copies', sql`${table.copies} between 1 and 99`)],
)

/** Only confirmed orders: a payment that fails leaves no trace here. */
export const orders = sqliteTable(
  'orders',
  {
    number: integer().primaryKey({ autoIncrement: true }),
    userId: text()
      .notNull()
      .references(() => user.id),
    /** Names one payment attempt, so sending it twice makes one order. */
    paymentKey: text().notNull(),
    /** The short number a person quotes for this payment. Null for the orders made before it existed. */
    reference: integer(),
    subtotalCents: integer().notNull(),
    discountCode: text(),
    discountPercent: integer().notNull(),
    discountCents: integer().notNull(),
    totalCents: integer().notNull(),
    createdAt: integer({ mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    uniqueIndex('orders_user_payment_key').on(table.userId, table.paymentKey),
    uniqueIndex('orders_reference').on(table.reference),
    index('orders_user_created').on(table.userId, table.createdAt),
  ],
)

/** A copy of what was bought, with the names and prices of that day: the catalogue can change after. */
export const orderLines = sqliteTable(
  'order_lines',
  {
    orderNumber: integer()
      .notNull()
      .references(() => orders.number, { onDelete: 'cascade' }),
    position: integer().notNull(),
    productId: text().notNull(),
    nameIt: text().notNull(),
    nameEn: text().notNull(),
    unitPriceCents: integer().notNull(),
    copies: integer().notNull(),
  },
  (table) => [primaryKey({ columns: [table.orderNumber, table.productId] })],
)

/** What a person says of a project they bought: one for each project, changed in place. */
export const reviews = sqliteTable(
  'reviews',
  {
    productId: text()
      .notNull()
      .references(() => products.id),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    stars: integer().notNull(),
    /** Null: only the stars. */
    comment: text(),
    /** The day it first came out: changing it doesn't move it. */
    createdAt: integer({ mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.productId, table.userId] }), check('reviews_stars', sql`${table.stars} between 1 and 5`)],
)
