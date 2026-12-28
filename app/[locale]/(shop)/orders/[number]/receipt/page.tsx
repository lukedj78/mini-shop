import type { Metadata } from 'next'
import { getFormatter, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/shop/button-link'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Row, SummaryPanel, TotalsList } from '@/components/shop/totals'
import { getReceiptOf } from '@/lib/queries/orders'
import { requireUser } from '@/lib/queries/session'

type Props = PageProps<'/[locale]/orders/[number]/receipt'>

async function findReceipt(params: Props['params']) {
  const { number } = await params
  const user = await requireUser(`/orders/${encodeURIComponent(number)}/receipt`)
  return (await getReceiptOf(user.id, number)) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await findReceipt(params)
  return { title: (await getTranslations('Orders'))('receiptOf', { number: String(number) }) }
}

export default async function ReceiptPage({ params }: Props) {
  const [receipt, t, format] = await Promise.all([findReceipt(params), getTranslations('Orders'), getFormatter()])
  return (
    <PageBody>
      <div>
        <ButtonLink variant="link-ink" className="min-h-11" href={`/orders/${receipt.number}`}>
          {t('backToOrder')}
        </ButtonLink>
        <PageTitle>{t('receiptOf', { number: String(receipt.number) })}</PageTitle>
        <p className="mt-tight wrap-anywhere text-muted-foreground">
          {t('paidBy', { name: receipt.buyer, email: receipt.email, date: format.dateTime(receipt.createdAt, 'day') })}
        </p>
        {receipt.reference && <p className="text-muted-foreground">{t('reference', { reference: String(receipt.reference) })}</p>}
      </div>
      <SummaryPanel title={t('paidTitle')}>
        <dl className="flex flex-col gap-item border-b border-border pb-item">
          {receipt.lines.map((line) => (
            <Row key={line.productId} label={`${line.name} × ${line.copies}`} value={format.number(line.lineCents / 100, 'price')} />
          ))}
        </dl>
        <TotalsList {...receipt} />
      </SummaryPanel>
    </PageBody>
  )
}
