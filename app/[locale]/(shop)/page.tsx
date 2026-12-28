import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { PageBody } from '@/components/shop/page-body'
import { routing } from '@/i18n/routing'
import { Catalogue } from './_components/catalogue'
import { Hero } from './_components/hero'

export default async function CatalogPage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return (
    <>
      <Hero />
      <PageBody>
        <Catalogue />
      </PageBody>
    </>
  )
}
