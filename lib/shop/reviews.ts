import { and, avg, count, desc, eq } from 'drizzle-orm'
import type { Database } from '@/lib/db/open'
import { user } from '@/lib/db/auth-schema'
import { orderLines, orders, products, reviews } from '@/lib/db/schema'

export const COMMENT_MAX = 500

export type Review = { stars: number; comment: string | null; createdAt: Date }
export type ReviewRefusal = 'unknown' | 'notBought'

/** The latest order of this person with this project in it. Undefined when they never bought it. */
export function lastOrderWith(db: Pick<Database, 'select'>, userId: string, productId: string) {
  return db
    .select({ number: orders.number })
    .from(orders)
    .innerJoin(orderLines, eq(orderLines.orderNumber, orders.number))
    .where(and(eq(orders.userId, userId), eq(orderLines.productId, productId)))
    .orderBy(desc(orders.createdAt), desc(orders.number))
    .limit(1)
    .get()?.number
}

/**
 * Publishes this person's review of a project, or changes the one they have: there is never a second. Null when done.
 * `comment` has already been measured.
 */
export function saveReview(
  db: Database,
  { userId, productId, stars, comment }: { userId: string; productId: string; stars: number; comment: string },
  now = new Date(),
): ReviewRefusal | null {
  return db.transaction(
    (tx) => {
      if (!tx.select({ id: products.id }).from(products).where(eq(products.id, productId)).get()) return 'unknown'
      if (lastOrderWith(tx, userId, productId) === undefined) return 'notBought'
      // A comment of empty lines would push the others off the page.
      const said = { stars, comment: comment.trim().replace(/\s*\n\s*\n\s*/g, '\n\n') || null }
      tx.insert(reviews)
        .values({ userId, productId, ...said, createdAt: now })
        .onConflictDoUpdate({ target: [reviews.productId, reviews.userId], set: said })
        .run()
      return null
    },
    { behavior: 'immediate' },
  )
}

/** Takes away this person's own review, if they have one. */
export function deleteReview(db: Database, userId: string, productId: string) {
  db.delete(reviews).where(and(eq(reviews.userId, userId), eq(reviews.productId, productId))).run()
}

const fields = { stars: reviews.stars, comment: reviews.comment, createdAt: reviews.createdAt }

export function getOwnReview(db: Database, userId: string, productId: string): Review | undefined {
  return db.select(fields).from(reviews).where(and(eq(reviews.userId, userId), eq(reviews.productId, productId))).get()
}

/** The projects this person has reviewed. */
export function reviewedBy(db: Database, userId: string): Set<string> {
  return new Set(db.select({ productId: reviews.productId }).from(reviews).where(eq(reviews.userId, userId)).all().map(({ productId }) => productId))
}

/** Everything said of a project, the newest first, with the name each person has now. */
export function listReviews(db: Database, productId: string): (Review & { author: string })[] {
  return db
    .select({ ...fields, author: user.name })
    .from(reviews)
    .innerJoin(user, eq(user.id, reviews.userId))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt), desc(reviews.userId))
    .all()
}

export type Score = { average: number; count: number }

/** The average of each project that has a review. One that has none isn't here. */
export function listScores(db: Database): Map<string, Score> {
  const rows = db.select({ productId: reviews.productId, average: avg(reviews.stars).mapWith(Number), count: count() }).from(reviews).groupBy(reviews.productId).all()
  return new Map(rows.map(({ productId, ...score }) => [productId, score]))
}
