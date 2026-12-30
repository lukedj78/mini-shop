import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { listProducts, sortProducts } from '@/lib/shop/catalogue'
import { plainProject } from '@/lib/shop/plain'
import { listScores } from '@/lib/shop/reviews'

export default defineTool({
  title: 'Find projects',
  description: 'Lists the projects for 3D printers on sale in Mini Shop, with price, print time and, for those somebody has reviewed, the average rating out of 5 and the number of reviews. The catalogue is public and small: without filters it returns all of it.',
  inputSchema: z.object({
    locale: z.enum(['it', 'en']).default('it').describe('The language of names and descriptions.'),
    maxPrintMinutes: z.number().int().positive().optional().describe('Only projects that print within this many minutes.'),
    bestRatedFirst: z.boolean().optional().describe('The highest average rating first, those without reviews last. Otherwise the order of the shop.'),
  }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ locale, maxPrintMinutes = Infinity, bestRatedFirst = false }) {
    const scores = listScores(getDb())
    const found = listProducts(getDb(), locale).filter(({ printMinutes }) => printMinutes <= maxPrintMinutes)
    return { projects: sortProducts(found, bestRatedFirst ? 'rating' : 'shop', scores).map((product) => plainProject(locale, product, scores.get(product.id))) }
  },
})
