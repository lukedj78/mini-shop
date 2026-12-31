import 'server-only'
import { headers } from 'next/headers'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'
import { redirect } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getAuth } from '@/lib/auth'

export const getUser = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() })
  return session?.user ?? null
})

/** Who is signed in, for a page that needs it: anyone else goes through the sign-in and comes back to `returnTo`. A route that is not a page says its language. */
export async function requireUser(returnTo: string, locale?: Locale) {
  const user = await getUser()
  if (user) return user
  return redirect({ href: { pathname: '/login', query: { next: returnTo } }, locale: locale ?? (await getLocale()) })
}
