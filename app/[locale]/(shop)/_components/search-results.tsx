import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { PageTitle } from '@/components/shop/page-body'
import { getProducts } from '@/lib/queries/shop'
import { findByName } from '@/lib/shop/catalogue'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'

export async function SearchResults({ name }: { name: string }) {
  const [t, products] = await Promise.all([getTranslations('Search'), getProducts()])
  const found = findByName(products, name)
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <SearchForm searched={name} />
      {found.length > 0 ? (
        <>
          <p role="status" className="text-muted-foreground">
            {t('found', { count: found.length, name })}
          </p>
          <ProjectGrid products={found} />
        </>
      ) : (
        <>
          <p role="status">{t('none', { name })}</p>
          <ButtonLink href="/" variant="link-ink" className="self-start">
            {t('all')}
          </ButtonLink>
        </>
      )}
    </>
  )
}
