import 'server-only'
import { cookies } from 'next/headers'
import { readIds } from '@/lib/shop/favourites'

const NAME = 'mini-shop-favourites'

export async function readFavouriteIds() {
  return readIds((await cookies()).get(NAME)?.value)
}

/** Only in an action or a route handler: a page can't set cookies. A year from the last change. */
export async function saveFavouriteIds(ids: string[]) {
  ;(await cookies()).set(NAME, ids.join(','), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
}

/** This browser starts again with no favourites. Only in an action or a route handler. */
export async function forgetFavourites() {
  ;(await cookies()).delete(NAME)
}
