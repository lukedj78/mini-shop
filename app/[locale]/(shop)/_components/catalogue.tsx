import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { getScores } from '@/lib/queries/reviews'
import { getFavourites, getProducts } from '@/lib/queries/shop'
import { findByTime, sortProducts, type View } from '@/lib/shop/catalogue'
import { AnyTime } from './any-time'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'
import { ViewLinks } from './view-links'

export async function Catalogue({ view }: { view: View }) {
  const [t, tFavourites, products, favourites, scores] = await Promise.all([
    getTranslations('Catalogue'),
    getTranslations('Favourites'),
    getProducts(),
    getFavourites(),
    getScores(),
  ])
  const shown = findByTime(products, view.time)
  return (
    <>
      <div id="progetti" className="flex scroll-mt-row flex-col justify-between gap-tight md:flex-row md:items-baseline">
        <h2 className="text-heading-lg leading-heading-lg font-light">{t('title', { count: shown.length })}</h2>
        <p className="text-muted-foreground">{t('perCopy')}</p>
      </div>
      <SearchForm view={view} />
      {/* On a computer the link is in the header. */}
      <ButtonLink href="/favourites" variant="link-ink" className="min-h-11 self-start md:hidden">
        {tFavourites('open', { count: favourites.length })}
      </ButtonLink>
      <ViewLinks view={view} />
      {shown.length > 0 ? (
        <ProjectGrid products={sortProducts(shown, view.sort, scores)} />
      ) : (
        <>
          <p role="status">{t('noneInTime')}</p>
          <AnyTime view={view} />
        </>
      )}
    </>
  )
}
