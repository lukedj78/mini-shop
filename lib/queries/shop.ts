import 'server-only'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'
import { getDb } from '@/lib/db'
import { readCartId } from '@/lib/server/cart-cookie'
import { readFavouriteIds } from '@/lib/server/favourites-cookie'
import { cartStart, getCart } from '@/lib/shop/cart'
import { listProducts } from '@/lib/shop/catalogue'
import { favouritesAmong } from '@/lib/shop/favourites'
import { alsoBought, similarTo } from '@/lib/shop/related'

/** Read once per request, however many parts of the page ask for it. */
export const getCurrentCart = cache(async () => getCart(getDb(), await readCartId(), await getLocale()))

export const getCartStart = cache(async () => cartStart(getDb(), (await readCartId()) ?? ''))

export const getProducts = cache(async () => listProducts(getDb(), await getLocale()))

/** What the people who bought this project bought too. */
export const getAlsoBought = cache(async (productId: string) => alsoBought(getDb(), await getProducts(), productId))

/** The projects like this one, without those the page already shows as bought too. */
export const getSimilar = cache(async (productId: string) => similarTo(await getProducts(), productId, await getAlsoBought(productId)))

/** The projects this browser marked, the latest first. */
export const getFavourites = cache(async () => favouritesAmong(await getProducts(), await readFavouriteIds()))
