import { asc } from 'drizzle-orm'
import type { Locale } from '@/i18n/routing'
import type { Database } from '@/lib/db/open'
import { products } from '@/lib/db/schema'

/** `name` is in the language of the page, `names` in every language: a search finds them all. */
export type Product = { id: string; name: string; names: string[]; description: string; printMinutes: number; priceCents: number }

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
    }))
}

/** The projects with these letters in their name in either language, capitals or not: changing language keeps the search. Several spaces in a row count as one, as a pasted name may have them. */
export function findByName(all: Product[], text: string): Product[] {
  const wanted = text.trim().replace(/\s+/g, ' ').toLowerCase()
  return all.filter(({ names }) => names.some((name) => name.toLowerCase().includes(wanted)))
}
