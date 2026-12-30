import { formats } from '@/i18n/formats'
import { routing, type Locale } from '@/i18n/routing'
import type { Order } from './orders'
import type { Cart } from './cart'
import type { Product } from './catalogue'
import type { Score } from './reviews'

// The shop as plain text and numbers, for programs: every amount and date is already written as the pages write it, so
// nobody has to work it out again.

const price = (locale: Locale, cents: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100)

/** `score` is the project's own, when somebody has reviewed it. What people wrote, and who they are, stays on the page of the reviews. */
export const plainProject = (locale: Locale, { id, name, description, printMinutes, priceCents }: Product, score?: Score) => ({
  id,
  name,
  description,
  printMinutes,
  price: price(locale, priceCents),
  rating: score ? { average: new Intl.NumberFormat(locale, formats.number.score).format(score.average), reviews: score.count } : null,
  // For programs outside the page, so it says the language.
  path: `${locale === routing.defaultLocale ? '/' : `/${locale}`}#${id}`,
})
export type PlainProject = ReturnType<typeof plainProject>

export const plainOrder = (locale: Locale, order: Order) => ({
  number: order.number,
  date: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Rome' }).format(order.createdAt),
  status: 'confirmed' as const,
  total: price(locale, order.totalCents),
  discount: order.discountCents > 0 ? price(locale, order.discountCents) : null,
  projects: order.lines.map(({ name, copies }) => ({ name, copies })),
  path: `/orders/${order.number}`,
})
export type PlainOrder = ReturnType<typeof plainOrder>

export const plainCart = (locale: Locale, cart: Cart) => ({
  projects: cart.lines.map(({ name, copies, unitPriceCents }) => ({ name, copies, pricePerCopy: price(locale, unitPriceCents) })),
  subtotal: price(locale, cart.subtotalCents),
  discountCode: cart.discountCode,
  discount: cart.discountCents > 0 ? price(locale, cart.discountCents) : null,
  total: price(locale, cart.totalCents),
})
