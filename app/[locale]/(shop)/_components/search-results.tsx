import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { PageTitle } from '@/components/shop/page-body'
import { getScores } from '@/lib/queries/reviews'
import { getProducts } from '@/lib/queries/shop'
import { findByName, findByTime, sortProducts, viewHref, type View } from '@/lib/shop/catalogue'
import { AnyTime } from './any-time'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'
import { ViewLinks } from './view-links'

export async function SearchResults({ name, view }: { name: string; view: View }) {
  const [t, products, scores] = await Promise.all([getTranslations('Search'), getProducts(), getScores()])
  const named = findByName(products, name)
  const found = findByTime(named, view.time)
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <SearchForm view={view} />
      {named.length === 0 ? (
        <>
          <p role="status">{t('none', { name })}</p>
          <ButtonLink href={viewHref({ sort: view.sort, time: 'all' })} variant="link-ink" className="self-start">
            {t('all')}
          </ButtonLink>
        </>
      ) : (
        // The same parts in the same places with or without results, so the link just pressed keeps the focus.
        <>
          <p role="status" className="text-muted-foreground">
            {found.length > 0 ? t('found', { count: found.length, name }) : t('noneInTime', { name })}
          </p>
          <ViewLinks view={view} />
          {found.length > 0 ? <ProjectGrid products={sortProducts(found, view.sort, scores)} /> : <AnyTime view={view} />}
        </>
      )}
    </>
  )
}
