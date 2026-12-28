export const VISITOR_COOKIE = 'mini-shop-visitor'

/** The random id of a browser that talks to the assistant without an account, from a Cookie header. */
export function visitorIn(cookieHeader: string | null) {
  const pair = cookieHeader?.split(/;\s*/).find((each) => each.startsWith(`${VISITOR_COOKIE}=`))
  const id = pair?.slice(VISITOR_COOKIE.length + 1)
  return id && /^[0-9a-f-]{36}$/.test(id) ? id : null
}
