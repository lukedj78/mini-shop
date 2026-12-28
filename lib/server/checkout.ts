'use server'

import { refresh } from 'next/cache'
import { getLocale } from 'next-intl/server'
import { z } from 'zod'
import { redirect } from '@/i18n/navigation'
import { getDb } from '@/lib/db'
import { requireUser } from '@/lib/queries/session'
import { placeOrder, type PaymentRefusal } from '@/lib/shop/orders'
import { readCartId } from './cart-cookie'

/** Far above any order of the shop: what comes from the browser has a limit. */
const MOST_CENTS = 100_00

const payment = z.object({
  cardNumber: z.string().trim().min(1).max(40),
  expectedTotalCents: z.number().int().nonnegative().max(MOST_CENTS),
  paymentKey: z.uuid(),
})

/** Pays for the cart of this browser. A payment that goes through moves on to the order and never comes back here. */
export async function pay(input: z.infer<typeof payment>): Promise<{ ok: false; reason: Exclude<PaymentRefusal, 'emptyCart'> }> {
  const [user, locale, cartId] = await Promise.all([requireUser('/checkout'), getLocale(), readCartId()])
  const parsed = payment.safeParse(input)
  if (!parsed.success) return { ok: false, reason: 'cardInvalid' }

  const result = placeOrder(getDb(), { userId: user.id, cartId: cartId ?? '', ...parsed.data })
  // The cart changed too when it goes through or is found empty: without this the header would keep the old count.
  refresh()
  if (result.ok) return redirect({ href: { pathname: `/orders/${result.orderNumber}`, query: { paid: '1' } }, locale })
  // Paid or emptied in another tab.
  if (result.reason === 'emptyCart') return redirect({ href: '/cart', locale })
  return { ok: false, reason: result.reason }
}
