import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { PageTitle } from '@/components/shop/page-body'
import { getScores } from '@/lib/queries/reviews'
import { getProducts } from '@/lib/queries/shop'
import { findByName, sortProducts, type Sort } from '@/lib/shop/catalogue'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'
import { SortLinks } from './sort-links'

export async function SearchResults({ name, sort }: { name: string; sort: Sort }) {
  const [t, products, scores] = await Promise.all([getTranslations('Search'), getProducts(), getScores()])
  const found = findByName(products, name)
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <SearchForm searched={name} sort={sort} />
      {found.length > 0 ? (
        <>
          <p role="status" className="text-muted-foreground">
            {t('found', { count: found.length, name })}
          </p>
          <SortLinks sort={sort} searched={name} />
          <ProjectGrid products={sortProducts(found, sort, scores)} />
        </>
      ) : (
        <>
          <p role="status">{t('none', { name })}</p>
          <ButtonLink href={{ pathname: '/', query: sort === 'shop' ? {} : { sort } }} variant="link-ink" className="self-start">
            {t('all')}
          </ButtonLink>
        </>
      )}
    </>
  )
}
