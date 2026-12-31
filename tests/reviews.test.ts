import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { user } from '@/lib/db/auth-schema'
import { openDatabase, type Database } from '@/lib/db/open'
import { orderLines, orders, reviews } from '@/lib/db/schema'
import { deleteReview, getOwnReview, lastOrderWith, listReviews, listScores, reviewedBy, saveReview } from '@/lib/shop/reviews'

const ADA = 'demo-ada'
const GRACE = 'demo-grace'
const TOP = 'trottola'

describe('the reviews', () => {
  let db: Database
  const buy = (userId: string, productId: string, paymentKey: string) => {
    const { number } = db
      .insert(orders)
      .values({ userId, paymentKey, subtotalCents: 35, discountPercent: 0, discountCents: 0, totalCents: 35, createdAt: new Date() })
      .returning()
      .get()
    db.insert(orderLines).values({ orderNumber: number, position: 1, productId, nameIt: 'x', nameEn: 'x', unitPriceCents: 35, copies: 1 }).run()
  }
  const say = (userId: string, stars: number, comment = '', now?: Date) => saveReview(db, { userId, productId: TOP, stars, comment }, now)

  beforeEach(() => {
    db = openDatabase(':memory:')
    db.delete(orderLines).run()
    db.delete(orders).run()
    buy(ADA, TOP, 'ada-1')
  })

  it('are only for who bought that project', () => {
    expect(lastOrderWith(db, ADA, 'vaso-a-spirale')).toBeUndefined()
    expect(lastOrderWith(db, GRACE, TOP)).toBeUndefined()
    const first = lastOrderWith(db, ADA, TOP)!
    buy(GRACE, TOP, 'grace-1')
    buy(ADA, 'vaso-a-spirale', 'ada-2')
    expect(lastOrderWith(db, ADA, TOP)).toBe(first)
    buy(ADA, TOP, 'ada-3')
    expect(lastOrderWith(db, ADA, TOP)).toBe(first + 3)
    db.delete(orders).run()
    buy(ADA, TOP, 'ada-4')
    expect(say(GRACE, 5)).toBe('notBought')
    expect(saveReview(db, { userId: ADA, productId: 'vaso-a-spirale', stars: 5, comment: '' })).toBe('notBought')
    expect(saveReview(db, { userId: ADA, productId: 'nothing', stars: 5, comment: '' })).toBe('unknown')
    expect(db.select().from(reviews).all()).toEqual([])
  })

  it('are one for each person, whatever they bought and however often they press', () => {
    buy(ADA, TOP, 'ada-2')
    const first = new Date('2026-12-01T10:00:00Z')
    expect(say(ADA, 4, '  Gira bene. ', first)).toBeNull()
    expect(say(ADA, 2, '', new Date('2026-12-05T10:00:00Z'))).toBeNull()
    // Changed in place, with the day it first came out.
    expect(listReviews(db, TOP)).toEqual([{ stars: 2, comment: null, createdAt: first, author: 'Ada' }])
    expect(getOwnReview(db, ADA, TOP)).toEqual({ stars: 2, comment: null, createdAt: first })
    expect([...reviewedBy(db, ADA)]).toEqual([TOP])
  })

  it('keep the paragraphs of a comment, not its empty lines', () => {
    say(ADA, 5, 'Una riga\nun’altra\n\n\n \n\nun paragrafo')
    expect(getOwnReview(db, ADA, TOP)?.comment).toBe('Una riga\nun’altra\n\nun paragrafo')
  })

  it('never have fewer than one star or more than five', () => {
    expect(() => say(ADA, 0)).toThrow()
    expect(() => say(ADA, 6)).toThrow()
  })

  it('come newest first, with their average, and a project without any has none', () => {
    buy(GRACE, TOP, 'grace-1')
    say(ADA, 5, 'a', new Date('2026-12-01T10:00:00Z'))
    say(GRACE, 4, 'b', new Date('2026-12-02T10:00:00Z'))
    expect(listReviews(db, TOP).map(({ comment }) => comment)).toEqual(['b', 'a'])
    expect([...listScores(db)]).toEqual([[TOP, { average: 4.5, count: 2 }]])
  })

  it('are taken away one by one by who wrote them, and all with their account', () => {
    buy(GRACE, TOP, 'grace-1')
    say(ADA, 5)
    say(GRACE, 4)
    deleteReview(db, GRACE, TOP)
    expect(listReviews(db, TOP).map(({ author }) => author)).toEqual(['Ada'])
    expect(say(GRACE, 1)).toBeNull()
    db.delete(orderLines).run()
    db.delete(orders).run()
    db.delete(user).where(eq(user.id, ADA)).run()
    expect(listReviews(db, TOP).map(({ author }) => author)).toEqual(['Grace'])
  })
})
