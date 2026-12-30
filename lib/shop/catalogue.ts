import { asc } from 'drizzle-orm'
import { formats } from '@/i18n/formats'
import type { Locale } from '@/i18n/routing'
import type { Database } from '@/lib/db/open'
import { products, type Label } from '@/lib/db/schema'
import type { Score } from './reviews'

/** `name` is in the language of the page, `names` in every language: a search finds them all. `labels` are for the shop alone, no page writes them. */
export type Product = { id: string; name: string; names: string[]; description: string; printMinutes: number; priceCents: number; labels: Label[] }

/** A name saved in both languages, in the one asked for. */
export const nameIn = (locale: Locale, row: { nameIt: string; nameEn: string }) => (locale === 'it' ? row.nameIt : row.nameEn)

export function listProducts(db: Database, locale: Locale): Product[] {
  return db
    .select()
    .from(products)
    .orderBy(asc(products.position))
    .all()
    .map((row) => ({
      id: row.id,
      name: nameIn(locale, row),
      names: [row.nameIt, row.nameEn],
      description: locale === 'it' ? row.descriptionIt : row.descriptionEn,
      printMinutes: row.printMinutes,
      priceCents: row.priceCents,
      labels: row.labels,
    }))
}

/** The projects with these letters in their name in either language, capitals or not: changing language keeps the search. Several spaces in a row count as one, as a pasted name may have them. */
export function findByName(all: Product[], text: string): Product[] {
  const wanted = text.trim().replace(/\s+/g, ' ').toLowerCase()
  return all.filter(({ names }) => names.some((name) => name.toLowerCase().includes(wanted)))
}

/** The orders the catalogue can be read in, as the address writes them. The first is the shop's own, where everyone starts. */
export const SORTS = ['shop', 'price-low', 'price-high', 'rating'] as const
export type Sort = (typeof SORTS)[number]

/** The order an address asks for. One that doesn't exist is the shop's own. */
export const readSort = (asked: unknown): Sort => SORTS.find((sort) => sort === asked) ?? 'shop'

/** How long a print may take, as the address writes it. The first is every project. */
export const TIMES = ['all', '1h', '3h', 'over-3h'] as const
export type Time = (typeof TIMES)[number]

/** The time an address asks for. One that doesn't exist is every project. */
export const readTime = (asked: unknown): Time => TIMES.find((time) => time === asked) ?? 'all'

const inTime: Record<Time, (minutes: number) => boolean> = {
  all: () => true,
  '1h': (minutes) => minutes <= 60,
  '3h': (minutes) => minutes <= 180,
  'over-3h': (minutes) => minutes > 180,
}

/** The projects printed in this time, in the order they came. */
export const findByTime = (all: Product[], time: Time) => all.filter(({ printMinutes }) => inTime[time](printMinutes))

/** What a visitor chose to see of the catalogue. All of it is in the address, so it can be reloaded and shared. */
export type View = { sort: Sort; time: Time; searched?: string }

/** The address of a view: what is as the shop shows it stays out. */
export const viewHref = ({ sort, time, searched }: View) => ({
  pathname: '/' as const,
  query: { ...(searched && { q: searched }), ...(sort !== 'shop' && { sort }), ...(time !== 'all' && { time }) },
})

const shownScore = new Intl.NumberFormat('en', formats.number.score)

/**
 * These projects in the order asked for; `all` comes in the shop's own, which settles every tie. The vote compared is the one
 * written on the card, to one decimal: between two that read the same, the project with more reviews comes first. One with no
 * reviews comes last.
 */
export function sortProducts(all: Product[], sort: Sort, scores: Map<string, Score>): Product[] {
  if (sort === 'shop') return all
  if (sort === 'price-low') return all.toSorted((a, b) => a.priceCents - b.priceCents)
  if (sort === 'price-high') return all.toSorted((a, b) => b.priceCents - a.priceCents)
  const read = ({ id }: Product) => {
    const score = scores.get(id)
    return score ? { average: Number(shownScore.format(score.average)), count: score.count } : { average: 0, count: 0 }
  }
  return all.toSorted((a, b) => read(b).average - read(a).average || read(b).count - read(a).count)
}
