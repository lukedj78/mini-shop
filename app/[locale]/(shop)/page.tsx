import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { PageBody } from '@/components/shop/page-body'
import { routing } from '@/i18n/routing'
import { readSort, readTime } from '@/lib/shop/catalogue'
import { Catalogue } from './_components/catalogue'
import { GoneNotice } from './_components/gone-notice'
import { Hero } from './_components/hero'
import { RememberCatalogue } from './_components/last-catalogue'
import { SearchResults } from './_components/search-results'

export default async function CatalogPage({ params, searchParams }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const { q, sort, time } = await searchParams
  const searched = typeof q === 'string' ? q.trim() : ''
  const view = { sort: readSort(sort), time: readTime(time), searched }
  if (searched)
    return (
      <PageBody>
        <RememberCatalogue view={view} />
        {/* A new search starts without the last one's notice. */}
        <GoneNotice key={searched}>
          <SearchResults name={searched} view={view} />
        </GoneNotice>
      </PageBody>
    )
  return (
    <>
      <RememberCatalogue view={view} />
      <Hero />
      <PageBody>
        <GoneNotice>
          <Catalogue view={view} />
        </GoneNotice>
      </PageBody>
    </>
  )
}
