import { hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { getDb } from '@/lib/db'
import { getUser } from '@/lib/queries/session'
import { getOrder } from '@/lib/shop/orders'

/** The sample file of one bought project. Signed out, someone else's or never bought: the same 404 as for a wrong address. */
export async function GET(_request: Request, { params }: RouteContext<'/[locale]/orders/[number]/files/[productId]'>) {
  const { locale, number, productId } = await params
  const user = await getUser()
  if (!user || !hasLocale(routing.locales, locale)) return new Response(null, { status: 404 })
  const line = getOrder(getDb(), user.id, number, locale)?.lines.find((each) => each.productId === productId)
  if (!line) return new Response(null, { status: 404 })

  const t = await getTranslations({ locale, namespace: 'Orders' })
  return new Response(t('file', { name: line.name, number, copies: line.copies }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${number}-${productId}.txt"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
