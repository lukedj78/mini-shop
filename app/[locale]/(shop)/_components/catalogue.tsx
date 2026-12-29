import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { getFavourites, getProducts } from '@/lib/queries/shop'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'

export async function Catalogue() {
  const [t, tFavourites, products, favourites] = await Promise.all([getTranslations('Catalogue'), getTranslations('Favourites'), getProducts(), getFavourites()])
  return (
    <>
      <div id="progetti" className="flex scroll-mt-row flex-col justify-between gap-tight md:flex-row md:items-baseline">
        <h2 className="text-heading-lg leading-heading-lg font-light">{t('title', { count: products.length })}</h2>
        <p className="text-muted-foreground">{t('perCopy')}</p>
      </div>
      <SearchForm />
      {/* On a computer the link is in the header. */}
      <ButtonLink href="/favourites" variant="link-ink" className="min-h-11 self-start md:hidden">
        {tFavourites('open', { count: favourites.length })}
      </ButtonLink>
      <ProjectGrid products={products} />
    </>
  )
}
