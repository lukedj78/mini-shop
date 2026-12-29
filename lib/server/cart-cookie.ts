import 'server-only'
import { cookies } from 'next/headers'

const NAME = 'mini-shop-cart'

export async function readCartId() {
  return (await cookies()).get(NAME)?.value
}

/** Only in an action or a route handler: a page can't set cookies. */
export async function ensureCartId() {
  const jar = await cookies()
  const id = jar.get(NAME)?.value ?? crypto.randomUUID()
  // Written again on every use, so a cart lasts thirty days from the last change.
  jar.set(NAME, id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })
  return id
}

/** This browser starts again with an empty cart, in every tab. Only in an action or a route handler. */
export async function forgetCart() {
  ;(await cookies()).delete({ name: NAME, path: '/orders' })
}
