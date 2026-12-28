'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { NavLink } from '@/components/shop/nav-link'
import { usePathname } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'

const NAMES = { it: 'Italiano', en: 'English' }

export function LocaleSwitch() {
  return (
    <Suspense>
      <Links />
    </Suspense>
  )
}

function Links() {
  const t = useTranslations('Footer')
  const current = useLocale()
  const pathname = usePathname()
  // Such as where to go back to after signing in.
  const query = Object.fromEntries(useSearchParams())
  return (
    <nav aria-label={t('language')} className="flex gap-row">
      {routing.locales.map((locale) => (
        <NavLink
          key={locale}
          href={{ pathname, query }}
          locale={locale}
          lang={locale}
          aria-current={locale === current ? 'true' : undefined}
          className="text-muted-foreground aria-[current=true]:text-foreground"
        >
          {NAMES[locale]}
        </NavLink>
      ))}
    </nav>
  )
}
