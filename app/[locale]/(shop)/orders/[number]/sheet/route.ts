import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'
import { getDb } from '@/lib/db'
import { getUser } from '@/lib/queries/session'
import { getOrderSheet } from '@/lib/shop/orders'

/** An order as a CSV file, for a spreadsheet. */
export async function GET(_request: Request, { params }: RouteContext<'/[locale]/orders/[number]/sheet'>) {
  const { locale, number } = await params
  if (!(await getUser()) || !hasLocale(routing.locales, locale)) return new Response(null, { status: 404 })
  const sheet = getOrderSheet(getDb(), number, locale)
  if (!sheet) return new Response(null, { status: 404 })
  return new Response(sheet, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${Number(number)}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
