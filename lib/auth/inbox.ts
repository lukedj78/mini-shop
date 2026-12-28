import 'server-only'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { CODE_MINUTES } from './options'

const NAME = 'mini-shop-inbox'
const message = z.object({ email: z.string(), code: z.string().regex(/^\d{6}$/) })

export type InboxMessage = z.infer<typeof message>

// The demo inbox is a cookie of the browser that asked for the code. No other browser
// can see it. The database keeps only the code's hash, which hides it at a glance: six digits are quick to try one by one.

export async function leaveInInbox(content: InboxMessage) {
  ;(await cookies()).set(NAME, JSON.stringify(content), { httpOnly: true, sameSite: 'strict', path: '/', maxAge: CODE_MINUTES * 60 })
}

export async function readInbox(): Promise<InboxMessage | null> {
  const raw = (await cookies()).get(NAME)?.value
  if (!raw) return null
  try {
    return message.parse(JSON.parse(raw))
  } catch {
    return null
  }
}

export async function emptyInbox() {
  ;(await cookies()).delete(NAME)
}
