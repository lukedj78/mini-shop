import 'server-only'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'
import { getDb } from '@/lib/db'
import { readCartId } from '@/lib/server/cart-cookie'
import { readFavouriteIds } from '@/lib/server/favourites-cookie'
import { cartStart, getCart } from '@/lib/shop/cart'
import { listProducts } from '@/lib/shop/catalogue'
import { favouritesAmong } from '@/lib/shop/favourites'

/** Read once per request, however many parts of the page ask for it. */
export const getCurrentCart = cache(async () => getCart(getDb(), await readCartId(), await getLocale()))

export const getCartStart = cache(async () => cartStart(getDb(), (await readCartId()) ?? ''))

export const getProducts = cache(async () => listProducts(getDb(), await getLocale()))

/** The projects this browser marked, the latest first. */
export const getFavourites = cache(async () => favouritesAmong(await getProducts(), await readFavouriteIds()))
