import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { DownloadLink } from '@/components/shop/download-link'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Thumbnail } from '@/components/shop/thumbnail'
import { getBoughtProjects } from '@/lib/queries/orders'
import { requireUser } from '@/lib/queries/session'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Files'))('title') }
}

export default async function FilesPage() {
  const user = await requireUser('/orders/files')
  const [t, tOrders, projects] = await Promise.all([getTranslations('Files'), getTranslations('Orders'), getBoughtProjects(user.id)])
  if (projects.length === 0) {
    return (
      <PageBody>
        <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={tOrders('emptyAction')} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <div>
        <ButtonLink variant="link-ink" className="min-h-11" href="/orders">
          {tOrders('all')}
        </ButtonLink>
        <PageTitle>{t('title')}</PageTitle>
        <p className="mt-tight text-muted-foreground">{tOrders('filesNotice')}</p>
      </div>
      <ul className="border-b border-border">
        {projects.map(({ productId, name, copies, newestCopies, orderNumbers: [newest, ...others] }) => (
          <li key={productId} className="flex flex-col gap-item border-t border-border py-row md:flex-row md:items-center md:gap-panel">
            <div className="flex min-w-0 flex-1 items-center gap-item md:gap-panel">
              <Thumbnail productId={productId} />
              <div className="min-w-0">
                <h2 className="text-heading-sm leading-heading-sm">{name}</h2>
                <p className="text-muted-foreground">{t('copies', { copies, orders: 1 + others.length })}</p>
                <div className="flex flex-wrap items-center gap-x-snug">
                  {[newest, ...others].map((number) => (
                    <ButtonLink key={number} variant="link-ink" className="min-h-11" href={`/orders/${number}`}>
                      {tOrders('order', { number: String(number) })}
                    </ButtonLink>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-item md:flex-row-reverse">
              <DownloadLink href={`/orders/${newest}/files/${productId}`} aria-label={tOrders('downloadNamed', { name })}>
                {tOrders('download')}
              </DownloadLink>
              {others.length > 0 && <p className="text-sm text-muted-foreground">{t('fileOf', { number: String(newest), copies: newestCopies })}</p>}
            </div>
          </li>
        ))}
      </ul>
    </PageBody>
  )
}
