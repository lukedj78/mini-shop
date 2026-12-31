import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { getFavourites } from '@/lib/queries/shop'
import { GoneNotice } from '../_components/gone-notice'
import { ProjectGrid } from '../_components/project-grid'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Favourites'))('title') }
}

export default async function FavouritesPage() {
  const [t, favourites] = await Promise.all([getTranslations('Favourites'), getFavourites()])
  return (
    <PageBody>
      <GoneNotice>
        {favourites.length > 0 ? (
          <>
            <PageTitle>{t('title')}</PageTitle>
            <ProjectGrid products={favourites} />
          </>
        ) : (
          <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={t('emptyAction')} />
        )}
      </GoneNotice>
    </PageBody>
  )
}
