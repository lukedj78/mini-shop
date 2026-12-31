'use server'

import { refresh } from 'next/cache'
import { getLocale } from 'next-intl/server'
import { z } from 'zod'
import { redirect } from '@/i18n/navigation'
import { getDb } from '@/lib/db'
import { requireUser } from '@/lib/queries/session'
import { getFavourites, getProducts } from '@/lib/queries/shop'
import { addMissing, addToCart, applyCode, buyAgain, MAX_COPIES, removeCode, removeFromCart, setCopies, type AddRefusal, type BuyAgainRefusal, type CodeRefusal } from '@/lib/shop/cart'
import { goneAmong } from '@/lib/shop/favourites'
import { ensureCartId, readCartId } from './cart-cookie'
import { readFavouriteIds, saveGoneNames } from './favourites-cookie'
import type { ActionResult } from './result'

const productId = z.string().min(1).max(80)
const copies = z.number().int().min(1).max(MAX_COPIES)
const code = z.string().trim().min(1).max(40)

export async function addProduct(id: string): Promise<ActionResult<AddRefusal>> {
  const parsed = productId.safeParse(id)
  const refusal = parsed.success ? addToCart(getDb(), await ensureCartId(), parsed.data) : 'unknown'
  if (refusal === 'unknown') return { ok: false, reason: refusal }
  // At the limit too: the copies may have been changed in another tab, and the header still shows the old number.
  refresh()
  return refusal ? { ok: false, reason: refusal } : { ok: true }
}

/**
 * Puts one's own order in the cart again and opens the cart, which says what was added: it never comes back here. Whose
 * order it is comes from the session. After a refusal the page is drawn again, and says why.
 */
export async function buyOrderAgain(number: number): Promise<{ ok: false; reason: BuyAgainRefusal }> {
  const parsed = z.number().int().positive().safeParse(number)
  if (!parsed.success) return { ok: false, reason: 'unknown' }
  const [user, locale] = await Promise.all([requireUser(`/orders/${parsed.data}`), getLocale()])
  const result = buyAgain(getDb(), { userId: user.id, number: parsed.data, cartId: await ensureCartId() })
  refresh()
  if (!result.ok) return result
  return redirect({ href: { pathname: '/cart', query: { again: parsed.data, ...(result.full.length > 0 && { full: result.full.join() }) } }, locale })
}

/**
 * Puts this browser's favourites in the cart, without those already there, and opens the cart, which says what was added
 * and which of those the page showed left the sale. With none left to add it stays, and answers which ones did.
 */
export async function addFavourites(shown: { id: string; name: string }[]): Promise<{ gone: string[] }> {
  const parsed = z.array(z.object({ id: productId, name: z.string().min(1).max(80) })).max(200).safeParse(shown)
  const [favourites, ids, onSale, locale] = await Promise.all([getFavourites(), readFavouriteIds(), getProducts(), getLocale()])
  const gone = goneAmong(parsed.success ? parsed.data : [], ids, onSale).map(({ name }) => name)
  refresh()
  // Emptied in another tab, or all gone: the page drawn again says so.
  if (favourites.length === 0) return { gone }
  await saveGoneNames(gone)
  const added = addMissing(getDb(), await ensureCartId(), favourites.map(({ id }) => id))
  return redirect({ href: { pathname: '/cart', query: { favourites: added, there: favourites.length - added } }, locale })
}

export async function changeCopies(id: string, count: number): Promise<ActionResult<'invalid'>> {
  const parsed = z.tuple([productId, copies]).safeParse([id, count])
  if (!parsed.success) return { ok: false, reason: 'invalid' }
  const cartId = await readCartId()
  if (cartId) setCopies(getDb(), cartId, ...parsed.data)
  refresh()
  return { ok: true }
}

export async function removeProduct(id: string): Promise<ActionResult<'invalid'>> {
  const parsed = productId.safeParse(id)
  if (!parsed.success) return { ok: false, reason: 'invalid' }
  const cartId = await readCartId()
  if (cartId) removeFromCart(getDb(), cartId, parsed.data)
  refresh()
  return { ok: true }
}

export async function applyDiscount(input: string): Promise<ActionResult<CodeRefusal | 'missing'>> {
  const parsed = code.safeParse(input)
  if (!parsed.success) return { ok: false, reason: input.trim() ? 'unknown' : 'missing' }
  const cartId = await readCartId()
  const refusal = cartId ? applyCode(getDb(), cartId, parsed.data) : 'unknown'
  if (refusal) return { ok: false, reason: refusal }
  refresh()
  return { ok: true }
}

export async function removeDiscount(): Promise<void> {
  const cartId = await readCartId()
  if (cartId) removeCode(getDb(), cartId)
  refresh()
}
