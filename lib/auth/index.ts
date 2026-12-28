import 'server-only'
import { passkey } from '@better-auth/passkey'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { emailOTP } from 'better-auth/plugins'
import { getDb } from '@/lib/db'
import * as schema from '@/lib/db/auth-schema'
import { appUrl } from '@/lib/env'
import { CODE_MINUTES } from './inbox'
import { authSecret } from './secret'

const create = () =>
  betterAuth({
    appName: 'Mini Shop',
    baseURL: appUrl,
    secret: authSecret(),
    database: drizzleAdapter(getDb(), { provider: 'sqlite', schema }),
    emailAndPassword: { enabled: false },
    // Codes are asked for and checked only by the actions in lib/server/access.ts, which hold the shop's rules on who
    // may have an account. Over HTTP only passkeys and the session are left.
    disabledPaths: [
      '/email-otp/send-verification-otp',
      '/email-otp/check-verification-otp',
      '/email-otp/verify-email',
      '/email-otp/request-password-reset',
      '/email-otp/reset-password',
      '/forget-password/email-otp',
      '/sign-in/email-otp',
      '/update-user',
    ],
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: 5,
        storeOTP: 'hashed',
        // Never called: the action makes the code itself and leaves it in the demo inbox.
        sendVerificationOTP: async () => {
          throw new Error('Mini Shop sends no email')
        },
      }),
      passkey({ rpName: 'Mini Shop', rpID: new URL(appUrl).hostname, origin: new URL(appUrl).origin }),
      // Last, so it sees the cookies set by the others when an action calls them.
      nextCookies(),
    ],
  })

const store = globalThis as typeof globalThis & { shopAuth?: ReturnType<typeof create> }

/** Made at the first use, like the database it needs. */
export const getAuth = () => (store.shopAuth ??= create())
