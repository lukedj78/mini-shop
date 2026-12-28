import 'server-only'
import { passkey } from '@better-auth/passkey'
import type { BetterAuthOptions } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { emailOTP } from 'better-auth/plugins'
import { getDb } from '@/lib/db'
import * as schema from '@/lib/db/auth-schema'
import { appUrl } from '@/lib/env'
import { authSecret } from './secret'

export const CODE_MINUTES = 10

/** Everything the shop decides about accounts. The Next app and the assistant's process each make their own instance of it. */
export const authOptions = () => ({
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
    // One account is shared by everyone who tries the shop: nobody may touch the sessions or the passkeys of the others.
    '/list-sessions',
    '/revoke-session',
    '/revoke-sessions',
    '/revoke-other-sessions',
    '/passkey/list-user-passkeys',
    '/passkey/update-passkey',
    '/passkey/delete-passkey',
  ],
  // The address and the browser of who signs in are real personal data, and the shop holds none.
  advanced: { ipAddress: { disableIpTracking: true } },
  databaseHooks: { session: { create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) } } },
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
  ],
}) satisfies BetterAuthOptions
