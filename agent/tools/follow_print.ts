import { eq } from 'drizzle-orm'
import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { orderLines, orders } from '@/lib/db/schema'

// Who may call it is decided by the channel that lists it.
export default defineTool({
  description: 'Says what is left to print of a purchase, from its number: the projects, how many copies of each, and the day it was made.',
  inputSchema: z.object({ number: z.number().int().positive() }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ number }) {
    const lines = getDb()
      .select({ name: orderLines.nameEn, copies: orderLines.copies, made: orders.createdAt })
      .from(orderLines)
      .innerJoin(orders, eq(orders.number, orderLines.orderNumber))
      .where(eq(orderLines.orderNumber, number))
      .all()
    return { number, made: lines[0]?.made.toISOString() ?? null, projects: lines.map(({ name, copies }) => ({ name, copies })) }
  },
})
