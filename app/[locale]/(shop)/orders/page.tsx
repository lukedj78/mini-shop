import type { Metadata } from 'next'
import { getFormatter, getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Thumbnail } from '@/components/shop/thumbnail'
import { getOrders } from '@/lib/queries/orders'
import { requireUser } from '@/lib/queries/session'
import { SignOutButton } from './_components/sign-out-button'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Orders'))('title') }
}

export default async function OrdersPage() {
  const user = await requireUser('/orders')
  const [t, format, orders] = await Promise.all([getTranslations('Orders'), getFormatter(), getOrders(user.id)])
  if (orders.length === 0) {
    return (
      <PageBody>
        <div className="flex justify-end">
          <AccountActions />
        </div>
        <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={t('emptyAction')} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <div className="flex flex-wrap items-center justify-between gap-x-item">
        <PageTitle>{t('title')}</PageTitle>
        <AccountActions />
      </div>
      <ul className="border-b border-border">
        {orders.map((order) => (
          <li key={order.number} className="flex flex-col gap-item border-t border-border py-row md:flex-row md:items-center">
            <div className="md:w-75 md:flex-none">
              <h2 className="text-heading-sm leading-heading-sm">{t('order', { number: String(order.number) })}</h2>
              <p className="text-muted-foreground">
                {t('summary', { date: format.dateTime(order.createdAt, 'day'), projects: order.lines.length, copies: order.copies })}
              </p>
            </div>
            <div className="flex flex-1 flex-wrap gap-tight">
              {order.lines.map(({ productId }) => (
                <Thumbnail key={productId} productId={productId} className="size-15" />
              ))}
            </div>
            <div className="flex items-center justify-between gap-panel">
              <p className="text-heading-sm tabular-nums">{format.number(order.totalCents / 100, 'price')}</p>
              <ButtonLink
                variant="link-ink"
                className="min-h-11"
                href={`/orders/${order.number}`}
                aria-label={t('openNamed', { number: String(order.number) })}
              >
                {t('open')}
              </ButtonLink>
            </div>
          </li>
        ))}
      </ul>
    </PageBody>
  )
}

async function AccountActions() {
  const t = await getTranslations('Orders')
  return (
    <div className="flex gap-row">
      <ButtonLink variant="link-ink" className="min-h-11" href={{ pathname: '/passkey', query: { next: '/orders' } }}>
        {t('addPasskey')}
      </ButtonLink>
      <SignOutButton />
    </div>
  )
}
