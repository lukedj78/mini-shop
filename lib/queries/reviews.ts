import 'server-only'
import { cache } from 'react'
import { getDb } from '@/lib/db'
import { getOwnReview, hasBought, listReviews, listScores, reviewedBy } from '@/lib/shop/reviews'

export const getScores = cache(async () => listScores(getDb()))

export const getReviews = cache(async (productId: string) => listReviews(getDb(), productId))

/** What this person may do with the reviews of a project: whether they bought it, and what they said of it. */
export const getReviewerOf = cache(async (userId: string, productId: string) => ({
  bought: hasBought(getDb(), userId, productId),
  own: getOwnReview(getDb(), userId, productId),
}))

export const getReviewedBy = cache(async (userId: string) => reviewedBy(getDb(), userId))
