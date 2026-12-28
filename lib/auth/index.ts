import 'server-only'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { authOptions } from './options'

function create() {
  const options = authOptions()
  // Last, so it sees the cookies set by the others when an action calls them.
  return betterAuth({ ...options, plugins: [...options.plugins, nextCookies()] })
}

const store = globalThis as typeof globalThis & { shopAuth?: ReturnType<typeof create> }

/** Made at the first use, like the database it needs. */
export const getAuth = () => (store.shopAuth ??= create())
