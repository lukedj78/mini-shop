import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { listProducts } from '@/lib/shop/catalogue'
import { plainProject } from '@/lib/shop/plain'
import { listScores } from '@/lib/shop/reviews'

export default defineTool({
  description: 'Shows the person the card of one project, with its picture, price, average rating and link. Use an id returned by find_projects.',
  inputSchema: z.object({ locale: z.enum(['it', 'en']), id: z.string().max(80) }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ locale, id }) {
    const product = listProducts(getDb(), locale).find((each) => each.id === id)
    return { project: product ? plainProject(locale, product, listScores(getDb()).get(id)) : null }
  },
})
