'use client'

import { passkeyClient } from '@better-auth/passkey/client'
import { createAuthClient } from 'better-auth/react'

/** Only for passkeys, which the browser itself has to make and use. Codes go through lib/server/access.ts. */
export const authClient = createAuthClient({ plugins: [passkeyClient()] })
