import { and, countDistinct, eq, gte, inArray, ne } from 'drizzle-orm'
import type { Database } from '@/lib/db/open'
import { orderLines, orders } from '@/lib/db/schema'
import type { Product } from './catalogue'

/** How many other projects a project's page suggests, at most. */
const SHOWN = 3

/** Fewer people than this and the page would tell what one of them bought. */
const PEOPLE = 3

/**
 * The projects bought by the same people who bought this one, in the same order or in others: the one most people have in
 * common first. `all` is what is on sale, in the shop's own order, which settles every tie. How many people they are stays
 * here: neither the page nor the assistant is told.
 */
export function alsoBought(db: Database, all: Product[], productId: string): Product[] {
  const buyers = db.select({ id: orders.userId }).from(orders).innerJoin(orderLines, eq(orderLines.orderNumber, orders.number)).where(eq(orderLines.productId, productId))
  const people = countDistinct(orders.userId)
  const rows = db
    .select({ id: orderLines.productId, people })
    .from(orderLines)
    .innerJoin(orders, eq(orders.number, orderLines.orderNumber))
    .where(and(inArray(orders.userId, buyers), ne(orderLines.productId, productId)))
    .groupBy(orderLines.productId)
    .having(gte(people, PEOPLE))
    .all()
  const inCommon = new Map(rows.map((row) => [row.id, row.people]))
  return all
    .filter(({ id }) => inCommon.has(id))
    .toSorted((a, b) => inCommon.get(b.id)! - inCommon.get(a.id)!)
    .slice(0, SHOWN)
}

/**
 * The projects like this one: those with a label in common, the most in common first, then the closest in print time and
 * price. Both count the same and in proportion: twice the time is as far as twice the price. `all` is in the shop's own
 * order, which settles every tie; what is in `shown` is already on the page. The only place that says what is similar.
 */
export function similarTo(all: Product[], productId: string, shown: Product[]): Product[] {
  const project = all.find(({ id }) => id === productId)
  if (!project) return []
  const taken = new Set([productId, ...shown.map(({ id }) => id)])
  return all
    .filter(({ id }) => !taken.has(id))
    .map((product) => ({
      product,
      inCommon: product.labels.filter((label) => project.labels.includes(label)).length,
      distance: Math.abs(Math.log(product.printMinutes / project.printMinutes)) + Math.abs(Math.log(product.priceCents / project.priceCents)),
    }))
    .filter(({ inCommon }) => inCommon > 0)
    .toSorted((a, b) => b.inCommon - a.inCommon || a.distance - b.distance)
    .slice(0, SHOWN)
    .map(({ product }) => product)
}
