import type { Metadata } from 'next'
import { getFormatter, getTranslations } from 'next-intl/server'
import { Fragment } from 'react'
import { ButtonLink } from '@/components/shop/button-link'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Thumbnail } from '@/components/shop/thumbnail'
import { safeDestination } from '@/lib/auth/destination'
import { getOrdersPage } from '@/lib/queries/orders'
import { requireUser } from '@/lib/queries/session'
import { SignOutButton } from './_components/sign-out-button'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Orders'))('title') }
}

export default async function OrdersPage({ searchParams }: PageProps<'/[locale]/orders'>) {
  const { page: asked } = await searchParams
  const here = `/orders?page=${asked}`
  // An address that names no page is the list from the start.
  const address = safeDestination(here) === here ? here : '/orders'
  const user = await requireUser(address)
  const [t, format, { orders, page, pages }] = await Promise.all([getTranslations('Orders'), getFormatter(), getOrdersPage(user.id, typeof asked === 'string' ? asked : undefined)])
  if (orders.length === 0) {
    return (
      <PageBody>
        <div className="flex justify-end">
          <AccountActions back={address} />
        </div>
        <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={t('emptyAction')} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <div className="flex flex-wrap items-center justify-between gap-x-item">
        <PageTitle>{t('title')}</PageTitle>
        <AccountActions back={address} files />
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
      {pages > 1 && <PageLinks page={page} pages={pages} />}
    </PageBody>
  )
}

/** The first page, the last and the ones beside this: every order is reached without a link for each of a hundred pages. */
async function PageLinks({ page, pages }: { page: number; pages: number }) {
  const t = await getTranslations('Orders')
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((each) => each >= 1 && each <= pages)
  return (
    <nav aria-label={t('pages')} className="flex flex-wrap items-center gap-tight">
      {shown.map((each, index) => (
        <Fragment key={each}>
          {each - (shown[index - 1] ?? each) > 1 && <span aria-hidden>…</span>}
          <ButtonLink
            variant={each === page ? 'outline' : 'link-ink'}
            className="min-h-11 min-w-11 justify-center tabular-nums"
            href={{ pathname: '/orders', query: each > 1 ? { page: each } : {} }}
            aria-label={t('page', { page: String(each) })}
            aria-current={each === page ? 'page' : undefined}
          >
            {each}
          </ButtonLink>
        </Fragment>
      ))}
    </nav>
  )
}

async function AccountActions({ back, files }: { back: string; files?: boolean }) {
  const [t, tFiles] = await Promise.all([getTranslations('Orders'), getTranslations('Files')])
  return (
    <div className="flex flex-wrap justify-end gap-x-row">
      {files && (
        <ButtonLink variant="link-ink" className="min-h-11" href="/orders/files">
          {tFiles('title')}
        </ButtonLink>
      )}
      <ButtonLink variant="link-ink" className="min-h-11" href={{ pathname: '/passkey', query: { next: back } }}>
        {t('addPasskey')}
      </ButtonLink>
      <SignOutButton />
    </div>
  )
}
