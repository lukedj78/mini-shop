import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { getScores } from '@/lib/queries/reviews'
import { getFavourites, getProducts } from '@/lib/queries/shop'
import { sortProducts, type Sort } from '@/lib/shop/catalogue'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'
import { SortLinks } from './sort-links'

export async function Catalogue({ sort }: { sort: Sort }) {
  const [t, tFavourites, products, favourites, scores] = await Promise.all([
    getTranslations('Catalogue'),
    getTranslations('Favourites'),
    getProducts(),
    getFavourites(),
    getScores(),
  ])
  return (
    <>
      <div id="progetti" className="flex scroll-mt-row flex-col justify-between gap-tight md:flex-row md:items-baseline">
        <h2 className="text-heading-lg leading-heading-lg font-light">{t('title', { count: products.length })}</h2>
        <p className="text-muted-foreground">{t('perCopy')}</p>
      </div>
      <SearchForm sort={sort} />
      {/* On a computer the link is in the header. */}
      <ButtonLink href="/favourites" variant="link-ink" className="min-h-11 self-start md:hidden">
        {tFavourites('open', { count: favourites.length })}
      </ButtonLink>
      <SortLinks sort={sort} />
      <ProjectGrid products={sortProducts(products, sort, scores)} />
    </>
  )
}
