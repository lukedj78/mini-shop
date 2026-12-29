'use server'

import { APIError } from 'better-auth/api'
import { eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { headers } from 'next/headers'
import { getLocale } from 'next-intl/server'
import { z } from 'zod'
import { redirect } from '@/i18n/navigation'
import { getAuth } from '@/lib/auth'
import { safeDestination } from '@/lib/auth/destination'
import { emptyInbox, leaveInInbox } from '@/lib/auth/inbox'
import { getDb } from '@/lib/db'
import { passkey, user } from '@/lib/db/auth-schema'
import { forgetCart } from './cart-cookie'
import { forgetFavourites } from './favourites-cookie'
import type { ActionResult } from './result'

const email = z.string().trim().toLowerCase().max(200).pipe(z.email())
const login = z.object({ email })
// example.com is reserved for examples, so nobody leaves a real address.
const registration = z.object({ name: z.string().trim().min(1).max(80), email: email.refine((value) => value.endsWith('@example.com')) })

export type AccessRequest = { email: string; /** Only to create an account. */ name?: string }

const hasAccount = (address: string) => Boolean(getDb().select({ id: user.id }).from(user).where(eq(user.email, address)).get())

/** Makes a code and leaves it in this browser's demo inbox, if the person may have one. */
export async function requestCode(request: AccessRequest): Promise<ActionResult<'invalid' | 'emailUnknown' | 'emailTaken'>> {
  const creating = request.name !== undefined
  const parsed = (creating ? registration : login).safeParse(request)
  if (!parsed.success) return { ok: false, reason: 'invalid' }
  const address = parsed.data.email
  if (creating && hasAccount(address)) return { ok: false, reason: 'emailTaken' }
  if (!creating && !hasAccount(address)) return { ok: false, reason: 'emailUnknown' }

  const code = await getAuth().api.createVerificationOTP({ body: { email: address, type: 'sign-in' } })
  await leaveInInbox({ email: address, code })
  refresh()
  return { ok: true }
}

/**
 * Checks the code and signs in, creating the account when it was a registration. A wrong, used, expired or worn-out
 * code all give the same answer. Goes on to `next`, by way of the passkey page for who doesn't have one yet: the redirect
 * is here because the page that asked would send anyone signed in straight to `next`.
 */
export async function enterWithCode(request: AccessRequest & { code: string; next: string }): Promise<{ ok: false; reason: 'codeWrong' }> {
  const code = z.string().regex(/^\d{6}$/).safeParse(request.code)
  // Better Auth would create an account for any address with a good code, so who has none must pass the rules here too.
  const known = login.safeParse(request)
  const parsed = known.success && hasAccount(known.data.email) ? known : registration.safeParse(request)
  if (!code.success || !parsed.success) return { ok: false, reason: 'codeWrong' }

  const auth = getAuth()
  let userId: string
  try {
    const { user: signedIn } = await auth.api.signInEmailOTP({ body: { ...parsed.data, otp: code.data }, headers: await headers() })
    userId = signedIn.id
  } catch (error) {
    if (error instanceof APIError && error.statusCode < 500) {
      // Another tab may have asked for a newer code: the inbox on this page then shows it.
      refresh()
      return { ok: false, reason: 'codeWrong' }
    }
    throw error
  }

  await emptyInbox()
  const next = safeDestination(request.next)
  const hasPasskey = Boolean(getDb().select({ id: passkey.id }).from(passkey).where(eq(passkey.userId, userId)).get())
  return redirect({ href: hasPasskey ? next : { pathname: '/passkey', query: { next } }, locale: await getLocale() })
}

export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() })
  // On a shared computer, who comes next must not see what was about to be bought, or liked.
  await forgetCart()
  await forgetFavourites()
  redirect({ href: '/', locale: await getLocale() })
}
