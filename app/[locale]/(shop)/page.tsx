import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { PageBody } from '@/components/shop/page-body'
import { routing } from '@/i18n/routing'
import { Catalogue } from './_components/catalogue'
import { GoneNotice } from './_components/gone-notice'
import { Hero } from './_components/hero'
import { SearchResults } from './_components/search-results'

export default async function CatalogPage({ params, searchParams }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const { q } = await searchParams
  const searched = typeof q === 'string' ? q.trim() : ''
  if (searched)
    return (
      <PageBody>
        {/* A new search starts without the last one's notice. */}
        <GoneNotice key={searched}>
          <SearchResults name={searched} />
        </GoneNotice>
      </PageBody>
    )
  return (
    <>
      <Hero />
      <PageBody>
        <GoneNotice>
          <Catalogue />
        </GoneNotice>
      </PageBody>
    </>
  )
}
