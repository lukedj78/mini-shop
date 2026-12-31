import type { Metadata } from 'next'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ReadTool } from '@/components/agent/read-tool'
import { ButtonLink } from '@/components/shop/button-link'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { SummaryPanel, TotalsList } from '@/components/shop/totals'
import { getCartStart, getCurrentCart } from '@/lib/queries/shop'
import { plainCart } from '@/lib/shop/plain'
import { AgainNotice } from './_components/again-notice'
import { CartLineRow } from './_components/cart-line-row'
import { DiscountCode } from './_components/discount-code'
import { FavouritesNotice } from './_components/favourites-notice'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Cart'))('title') }
}

export default async function CartPage({ searchParams }: PageProps<'/[locale]/cart'>) {
  const [{ again, full, favourites, there, gone }, t, tTotals, format, locale, cart, start] = await Promise.all([
    searchParams,
    getTranslations('Cart'),
    getTranslations('Totals'),
    getFormatter(),
    getLocale(),
    getCurrentCart(),
    getCartStart(),
  ])
  if (cart.lines.length === 0) {
    return (
      <PageBody>
        <EmptyPlate title={t('emptyTitle')} text={t('emptyText')} action={t('emptyAction')} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <ReadTool name="read_cart" description="Reads the cart: projects, copies, discount and total." data={plainCart(locale, cart)} />
      <div>
        <PageTitle>{t('title')}</PageTitle>
        {start && <p className="mt-tight text-muted-foreground">{t('started', { date: format.dateTime(start, 'day') })}</p>}
      </div>
      {typeof again === 'string' && <AgainNotice number={again} full={String(full ?? '').split(',')} lines={cart.lines} />}
      {typeof favourites === 'string' && typeof there === 'string' && <FavouritesNotice added={favourites} there={there} gone={typeof gone === 'string' ? gone : '0'} lines={cart.lines} />}
      <div className="grid items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-section">
        <ul className="border-b border-border">
          {cart.lines.map((line) => (
            <CartLineRow key={line.productId} line={line} />
          ))}
        </ul>
        <SummaryPanel title={tTotals('title')}>
          <DiscountCode applied={cart.discountCode} expired={cart.expiredCode} />
          <TotalsList {...cart} />
          <ButtonLink href="/checkout" className="w-full">
            {t('checkout')}
          </ButtonLink>
        </SummaryPanel>
      </div>
    </PageBody>
  )
}
