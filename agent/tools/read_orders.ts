import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { getOrder, listOrders } from '@/lib/shop/orders'
import { plainOrder } from '@/lib/shop/plain'
import { signedInUser } from '../lib/identity'

export default defineTool({
  description:
    'Reads the orders of the person who is signed in, the newest first. With a number it returns only that order, or none if it is not theirs. It takes no person: whose orders they are comes from the session.',
  inputSchema: z.object({ locale: z.enum(['it', 'en']), number: z.number().int().positive().optional() }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ locale, number }, ctx) {
    const userId = signedInUser(ctx.session.auth.current)
    if (!userId) return { signedIn: false, orders: [] }
    const one = number === undefined ? undefined : getOrder(getDb(), userId, String(number), locale)
    const found = number === undefined ? listOrders(getDb(), userId, locale).slice(0, 20) : one ? [one] : []
    return { signedIn: true, orders: found.map((order) => plainOrder(locale, order)) }
  },
})
