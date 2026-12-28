'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { addOrderToCart, addToCart, applyCode, MAX_COPIES, removeCode, removeFromCart, setCopies, type CodeRefusal } from '@/lib/shop/cart'
import { ensureCartId, readCartId } from './cart-cookie'
import type { ActionResult } from './result'

const productId = z.string().min(1).max(80)
const copies = z.number().int().min(1).max(MAX_COPIES)
const orderNumber = z.number().int().min(1).max(999_999_999)
const code = z.string().trim().min(1).max(40)

export async function addProduct(id: string): Promise<ActionResult<'unknown'>> {
  const parsed = productId.safeParse(id)
  if (!parsed.success || !addToCart(getDb(), await ensureCartId(), parsed.data)) return { ok: false, reason: 'unknown' }
  refresh()
  return { ok: true }
}

/** Everything in a past order, once more. */
export async function buyAgain(number: number): Promise<ActionResult<'unknown'>> {
  const parsed = orderNumber.safeParse(number)
  if (!parsed.success || !addOrderToCart(getDb(), await ensureCartId(), parsed.data)) return { ok: false, reason: 'unknown' }
  refresh()
  return { ok: true }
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
