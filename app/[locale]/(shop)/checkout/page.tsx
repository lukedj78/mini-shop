import type { Metadata } from 'next'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/shop/button-link'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Row, SummaryPanel, TotalsList } from '@/components/shop/totals'
import { redirect } from '@/i18n/navigation'
import { requireUser } from '@/lib/queries/session'
import { getCurrentCart } from '@/lib/queries/shop'
import { readCartId } from '@/lib/server/cart-cookie'
import { sealPage } from '@/lib/shop/orders'
import { PaymentForm } from './_components/payment-form'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Checkout'))('title') }
}

export default async function CheckoutPage() {
  await requireUser('/checkout')
  const [t, tTotals, format, cart] = await Promise.all([getTranslations('Checkout'), getTranslations('Totals'), getFormatter(), getCurrentCart()])
  if (cart.lines.length === 0) return redirect({ href: '/cart', locale: await getLocale() })
  const pageSeal = sealPage((await readCartId()) ?? '', cart)
  return (
    <PageBody>
      <PageTitle>{t('title')}</PageTitle>
      <div className="grid items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-page">
        {/* First, so a phone shows what is being paid before the card. */}
        <div className="lg:order-last">
          <SummaryPanel title={tTotals('title')}>
            <dl className="flex flex-col gap-item border-b border-border pb-item">
              {cart.lines.map((line) => (
                <Row
                  key={line.productId}
                  label={t('line', { name: line.name, copies: line.copies })}
                  value={format.number(line.lineCents / 100, 'price')}
                />
              ))}
            </dl>
            <TotalsList {...cart} />
            <div>
              <ButtonLink variant="link-ink" className="min-h-11" href="/cart">
                {t('back')}
              </ButtonLink>
            </div>
          </SummaryPanel>
        </div>
        <PaymentForm totalCents={cart.totalCents} discountCode={cart.discountCode} pageSeal={pageSeal} paymentKey={crypto.randomUUID()} />
      </div>
    </PageBody>
  )
}
