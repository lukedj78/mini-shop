'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import { getProducts } from '@/lib/queries/shop'
import { favouritesAmong, withMark } from '@/lib/shop/favourites'
import { readFavouriteIds, saveFavouriteIds } from './favourites-cookie'
import type { ActionResult } from './result'

const input = z.tuple([z.string().min(1).max(80), z.boolean()])

/**
 * Says how it must end, not "the other way round": pressing twice, or in two tabs, can't undo itself.
 * A project no longer on sale can't be marked. Its mark can be taken away, and the answer says that it left the sale.
 */
export async function markFavourite(id: string, marked: boolean): Promise<ActionResult<'unknown', { gone: boolean }>> {
  const parsed = input.safeParse([id, marked])
  if (!parsed.success) return { ok: false, reason: 'unknown' }
  const products = await getProducts()
  const known = products.some((product) => product.id === id)
  // Only projects on sale are kept, so the cookie can't grow past the catalogue.
  const ids = favouritesAmong(products, withMark(await readFavouriteIds(), ...parsed.data)).map((product) => product.id)
  await saveFavouriteIds(ids)
  refresh()
  return known || !marked ? { ok: true, data: { gone: !known } } : { ok: false, reason: 'unknown' }
}
