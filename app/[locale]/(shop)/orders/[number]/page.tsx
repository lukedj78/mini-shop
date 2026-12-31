import type { Metadata } from 'next'
import { getFormatter, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/shop/button-link'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Thumbnail } from '@/components/shop/thumbnail'
import { SummaryPanel, TotalsList } from '@/components/shop/totals'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { getOrderOf } from '@/lib/queries/orders'
import { getReviewedBy } from '@/lib/queries/reviews'
import { requireUser } from '@/lib/queries/session'
import { getProducts } from '@/lib/queries/shop'
import { justPaid } from '@/lib/shop/orders'
import { BuyAgain } from './_components/buy-again'

type Props = PageProps<'/[locale]/orders/[number]'>

async function findOrder(params: Props['params']) {
  const { number } = await params
  const user = await requireUser(`/orders/${encodeURIComponent(number)}`)
  const order = (await getOrderOf(user.id, number)) ?? notFound()
  return { order, userId: user.id }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = (await findOrder(params)).order
  return { title: (await getTranslations('Orders'))('order', { number: String(number) }) }
}

export default async function OrderPage({ params, searchParams }: Props) {
  const [{ order, userId }, { paid }, t, tReviews, format, products] = await Promise.all([
    findOrder(params),
    searchParams,
    getTranslations('Orders'),
    getTranslations('Reviews'),
    getFormatter(),
    getProducts(),
  ])
  const reviewed = await getReviewedBy(userId)
  const onSale = new Set(products.map(({ id }) => id))
  const price = (cents: number) => format.number(cents / 100, 'price')
  return (
    <PageBody>
      <div>
        <ButtonLink variant="link-ink" className="min-h-11" href="/orders">
          {t('all')}
        </ButtonLink>
        <PageTitle>{t('order', { number: String(order.number) })}</PageTitle>
        <p className="mt-tight text-muted-foreground">{t('confirmed', { date: format.dateTime(order.createdAt, 'day') })}</p>
      </div>
      {paid === '1' && justPaid(order) && (
        <Alert variant="success" appearance="outline-tone" role="status">
          <AlertTitle>{t('paid')}</AlertTitle>
        </Alert>
      )}
      <div className="grid items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-section">
        <ul className="border-b border-border">
          {order.lines.map((line) => (
            <li key={line.productId} className="flex flex-col gap-item border-t border-border py-row md:flex-row md:items-center md:gap-panel">
              <div className="flex min-w-0 flex-1 items-center gap-item md:gap-panel">
                <Thumbnail productId={line.productId} />
                <div className="min-w-0">
                  <h2 className="text-heading-sm leading-heading-sm">{line.name}</h2>
                  <p className="text-muted-foreground tabular-nums">
                    {t('copiesAt', { copies: line.copies, price: price(line.unitPriceCents) })}
                  </p>
                  {onSale.has(line.productId) && (
                    <ButtonLink
                      variant="link-ink"
                      className="min-h-11"
                      href={`/projects/${line.productId}#recensioni`}
                      aria-label={tReviews(reviewed.has(line.productId) ? 'yoursNamed' : 'writeNamed', { name: line.name })}
                    >
                      {tReviews(reviewed.has(line.productId) ? 'yours' : 'write')}
                    </ButtonLink>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-item md:gap-panel">
                {/* A download, not a page: nothing to prefetch, and the browser keeps the address where it is. */}
                <ButtonLink
                  href={`/orders/${order.number}/files/${line.productId}`}
                  prefetch={false}
                  download
                  aria-label={t('downloadNamed', { name: line.name })}
                >
                  {t('download')}
                </ButtonLink>
                <p className="min-w-18 text-end text-heading-sm tabular-nums">{price(line.lineCents)}</p>
              </div>
            </li>
          ))}
        </ul>
        <SummaryPanel title={t('paidTitle')}>
          <TotalsList {...order} />
          {order.lines.some(({ productId }) => onSale.has(productId)) ? <BuyAgain number={order.number} /> : <p>{t('againNone')}</p>}
          <p className="text-sm text-muted-foreground">{t('filesNotice')}</p>
          <div className="flex flex-wrap gap-x-row">
            <ButtonLink variant="link-ink" className="min-h-11" href={`/orders/${order.number}/receipt`}>
              {t('receipt')}
            </ButtonLink>
            <ButtonLink variant="link-ink" className="min-h-11" href={`/orders/${order.number}/sheet`} prefetch={false} download>
              {t('sheet')}
            </ButtonLink>
          </div>
        </SummaryPanel>
      </div>
    </PageBody>
  )
}
