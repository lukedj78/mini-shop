import 'server-only'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { readIds } from '@/lib/shop/favourites'

const NAME = 'mini-shop-favourites'
const GONE = 'mini-shop-favourites-gone'

export async function readFavouriteIds() {
  return readIds((await cookies()).get(NAME)?.value)
}

/** Only in an action or a route handler: a page can't set cookies. A year from the last change. */
export async function saveFavouriteIds(ids: string[]) {
  ;(await cookies()).set(NAME, ids.join(','), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
}

/** This browser starts again with no favourites, and nothing to say of them. Only in an action or a route handler. */
export async function forgetFavourites() {
  const jar = await cookies()
  jar.delete(NAME)
  jar.delete(GONE)
}

const names = z.array(z.string().min(1).max(80)).max(10)

/**
 * The favourites that left the sale as they were being added, for the cart to name: the shop no longer has their names,
 * and an address could say anyone's. A few minutes, or until the next time. Only in an action or a route handler.
 */
export async function saveGoneNames(gone: string[]) {
  const jar = await cookies()
  if (gone.length === 0) return void jar.delete(GONE)
  jar.set(GONE, JSON.stringify(gone.slice(0, 10)), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 10 })
}

export async function readGoneNames() {
  try {
    return names.catch([]).parse(JSON.parse((await cookies()).get(GONE)?.value ?? '[]'))
  } catch {
    return []
  }
}
