import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Everything else is a page, and an address with no page gets the shop's own 404.
  matcher: '/((?!(?:api|eve|_next|_vercel|\\.well-known)(?:/|$)|.*\\.(?:svg|png|ico|txt|xml|webmanifest)$).*)',
}
