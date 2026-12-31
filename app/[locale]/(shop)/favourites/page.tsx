import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { getCurrentCart, getFavourites } from '@/lib/queries/shop'
import { GoneNotice } from '../_components/gone-notice'
import { ProjectGrid } from '../_components/project-grid'
import { AddAll } from './_components/add-all'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Favourites'))('title') }
}

export default async function FavouritesPage() {
  const [t, favourites, cart] = await Promise.all([getTranslations('Favourites'), getFavourites(), getCurrentCart()])
  const inCart = new Set(cart.lines.map(({ productId }) => productId))
  return (
    <PageBody>
      <GoneNotice>
        {favourites.length > 0 ? (
          <>
            <div className="flex flex-col items-start gap-item">
              <PageTitle>{t('title')}</PageTitle>
              {/* For one alone, its own button is enough. */}
              {favourites.length > 1 &&
                (favourites.every(({ id }) => inCart.has(id)) ? (
                  <div className="flex flex-wrap items-center gap-x-snug">
                    <p>{t('allInCart')}</p>
                    <ButtonLink href="/cart" variant="link-ink" className="min-h-11">
                      {t('toCart')}
                    </ButtonLink>
                  </div>
                ) : (
                  <AddAll projects={favourites.map(({ id, name }) => ({ id, name }))} />
                ))}
            </div>
            <ProjectGrid products={favourites} />
          </>
        ) : (
          <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={t('emptyAction')} />
        )}
      </GoneNotice>
    </PageBody>
  )
}
