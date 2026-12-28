import { betterAuth } from 'better-auth'
import type { AuthFn } from 'eve/channels/auth'
import { authOptions } from '@/lib/auth/options'
import { visitorIn } from '@/lib/auth/visitor'

const ACCOUNT = 'mini-shop-account'

let auth: ReturnType<typeof createAuth> | undefined
const createAuth = () => betterAuth(authOptions())

/**
 * Who is asking, from the cookies of the shop. An account first, otherwise the browser: each has its own conversations,
 * because eve serves a conversation only to the principal that started it. Nothing here comes from the conversation.
 */
export const shopSession: AuthFn<Request> = async (request) => {
  const session = await (auth ??= createAuth()).api.getSession({ headers: request.headers })
  if (session) return { authenticator: ACCOUNT, principalType: 'user', principalId: session.user.id, attributes: {} }
  const visitor = visitorIn(request.headers.get('cookie'))
  return visitor ? { authenticator: 'mini-shop-visitor', principalType: 'anonymous', principalId: visitor, attributes: {} } : null
}

/** The account behind a tool call, or null for a visitor and for the local development caller. */
export const signedInUser = (caller: { authenticator: string; principalId: string } | null | undefined) =>
  caller?.authenticator === ACCOUNT ? caller.principalId : null
