import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it',
  localePrefix: 'as-needed',
  // The address decides the language: `/` is always Italian, whatever the browser asks for.
  localeDetection: false,
})

export type Locale = (typeof routing.locales)[number]
