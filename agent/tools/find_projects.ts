import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { listProducts, sortProducts } from '@/lib/shop/catalogue'
import { plainProject } from '@/lib/shop/plain'
import { similarTo } from '@/lib/shop/related'
import { listScores } from '@/lib/shop/reviews'

export default defineTool({
  title: 'Find projects',
  description: 'Lists the projects for 3D printers on sale in Mini Shop, with price, print time and, for those somebody has reviewed, the average rating out of 5 and the number of reviews. The catalogue is public and small: without filters it returns all of it. With `likeId` it returns only the projects similar to that one, three at most; if that one is not on sale it returns none and `notOnSale`: ask which project they mean.',
  inputSchema: z.object({
    locale: z.enum(['it', 'en']).default('it').describe('The language of names and descriptions.'),
    maxPrintMinutes: z.number().int().positive().optional().describe('Only projects that print within this many minutes.'),
    minPrintMinutes: z.number().int().positive().optional().describe('Only projects that take at least this many minutes to print: 181 for more than 3 hours.'),
    bestRatedFirst: z.boolean().optional().describe('The highest average rating first, those without reviews last. Otherwise the order of the shop, or the most similar first with `likeId`.'),
    likeId: z.string().max(80).optional().describe('Only the projects similar to the one with this id, the most similar first.'),
  }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ locale, maxPrintMinutes = Infinity, minPrintMinutes = 0, bestRatedFirst = false, likeId }) {
    const scores = listScores(getDb())
    const inTime = listProducts(getDb(), locale).filter(({ id, printMinutes }) => id === likeId || (printMinutes >= minPrintMinutes && printMinutes <= maxPrintMinutes))
    // Nothing is left out for being in «Chi ha comprato questo ha comprato anche»: a missing name would tell what others bought.
    const found = likeId === undefined ? inTime : similarTo(inTime, likeId, [])
    const notOnSale = likeId !== undefined && !inTime.some(({ id }) => id === likeId)
    return { ...(notOnSale && { notOnSale }), projects: sortProducts(found, bestRatedFirst ? 'rating' : 'shop', scores).map((product) => plainProject(locale, product, scores.get(product.id))) }
  },
})
