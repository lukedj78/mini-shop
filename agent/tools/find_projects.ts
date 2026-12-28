import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { listProducts } from '@/lib/shop/catalogue'
import { plainProject } from '@/lib/shop/plain'

export default defineTool({
  title: 'Find projects',
  description: 'Lists the projects for 3D printers on sale in Mini Shop, with price and print time. The catalogue is public and small: without filters it returns all of it.',
  inputSchema: z.object({
    locale: z.enum(['it', 'en']).default('it').describe('The language of names and descriptions.'),
    maxPrintMinutes: z.number().int().positive().optional().describe('Only projects that print within this many minutes.'),
  }),
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  execute({ locale, maxPrintMinutes = Infinity }) {
    const found = listProducts(getDb(), locale).filter(({ printMinutes }) => printMinutes <= maxPrintMinutes)
    return { projects: found.map((product) => plainProject(locale, product)) }
  },
})
