import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import { formats } from './formats'
import { routing } from './routing'

// `requestLocale`, not `next/root-params`: server actions and route handlers read the locale through here too, and
// root params don't exist there.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    formats,
    timeZone: 'Europe/Rome',
  }
})
