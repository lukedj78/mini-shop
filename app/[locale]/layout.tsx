import '@fontsource/barlow/300.css'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow-condensed/400.css'
import '../globals.css'
import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { AgentRoot } from '@/components/agent/agent-root'
import { BrokenAction } from '@/components/shop/action'
import { SiteFooter } from '@/components/shop/site-footer'
import { SiteHeader } from '@/components/shop/site-header'
import { routing } from '@/i18n/routing'
import { Announcer } from '@/lib/a11y/announcer'

type Params = { params: Promise<{ locale: string }> }

export const viewport: Viewport = { themeColor: '#141414', colorScheme: 'light' }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'Meta' })
  return { title: { default: t('title'), template: `%s | ${t('title')}` }, description: t('description'), robots: { index: false } }
}

export default async function LocaleLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  return (
    <html lang={locale} data-theme="mini-shop">
      <body>
        <NextIntlClientProvider>
          <div className="flex min-h-svh flex-col">
            <SiteHeader />
            <main id="contenuto" className="flex flex-1 flex-col">
              {children}
              <BrokenAction />
            </main>
            <SiteFooter />
          </div>
          <Announcer />
          <AgentRoot />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
