'use server'

import { cookies } from 'next/headers'
import { VISITOR_COOKIE } from '@/lib/auth/visitor'
import { getUser } from '@/lib/queries/session'

/** Gives this browser the name its conversations are kept under. Called before the first question, so nobody who only looks around gets a cookie. */
export async function ensureVisitor() {
  const jar = await cookies()
  if (jar.has(VISITOR_COOKIE)) return
  jar.set(VISITOR_COOKIE, crypto.randomUUID(), { httpOnly: true, sameSite: 'strict', path: '/' })
}

/** Who is signed in now, for a page drawn some time ago. */
export async function currentAccount() {
  return (await getUser())?.id ?? null
}
