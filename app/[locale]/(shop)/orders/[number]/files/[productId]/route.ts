import { hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { getDb } from '@/lib/db'
import { requireUser } from '@/lib/queries/session'
import { getOrderFile } from '@/lib/shop/orders'

/** The sample file of one bought project. Someone else's or never bought: the same 404 as for a wrong address. Signed out: the sign-in, whatever the address. */
export async function GET(_request: Request, { params }: RouteContext<'/[locale]/orders/[number]/files/[productId]'>) {
  const { locale, number, productId } = await params
  if (!hasLocale(routing.locales, locale)) return new Response(null, { status: 404 })
  const user = await requireUser(`/orders/${encodeURIComponent(number)}`, locale)
  const file = getOrderFile(getDb(), user.id, number, productId, locale)
  if (!file) return new Response(null, { status: 404 })

  const t = await getTranslations({ locale, namespace: 'Orders' })
  return new Response(t('file', { name: file.name, number: String(file.orderNumber), copies: file.copies }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file.orderNumber}-${productId}.txt"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
