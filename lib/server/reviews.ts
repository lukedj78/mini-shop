'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { getUser } from '@/lib/queries/session'
import { COMMENT_MAX, deleteReview, saveReview, type ReviewRefusal } from '@/lib/shop/reviews'
import type { ActionResult } from './result'

const productId = z.string().min(1).max(80)
const input = z.object({ productId, stars: z.number().int().min(1).max(5), comment: z.string().trim().max(COMMENT_MAX) })

/** Who writes comes from the session, never from the request. After a refusal the page is drawn again and says why. */
export async function publishReview(review: z.input<typeof input>): Promise<ActionResult<ReviewRefusal | 'invalid' | 'signedOut'>> {
  const parsed = input.safeParse(review)
  if (!parsed.success) return { ok: false, reason: 'invalid' }
  const user = await getUser()
  const refusal = user ? saveReview(getDb(), { userId: user.id, ...parsed.data }) : 'signedOut'
  refresh()
  return refusal ? { ok: false, reason: refusal } : { ok: true }
}

/** Only one's own: there is no way to name another person's. */
export async function removeReview(id: string): Promise<ActionResult<'invalid' | 'signedOut'>> {
  const parsed = productId.safeParse(id)
  if (!parsed.success) return { ok: false, reason: 'invalid' }
  const user = await getUser()
  if (user) deleteReview(getDb(), user.id, parsed.data)
  refresh()
  return user ? { ok: true } : { ok: false, reason: 'signedOut' }
}
