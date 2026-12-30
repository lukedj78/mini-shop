import { getFormatter, getTranslations } from 'next-intl/server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Announce } from '@/lib/a11y/announcer'
import { getOrderOf } from '@/lib/queries/orders'
import { getUser } from '@/lib/queries/session'
import { getProducts } from '@/lib/queries/shop'
import { MAX_COPIES, type CartLine } from '@/lib/shop/cart'

/**
 * After «Buy again»: which order the projects come from, and which ones are missing or stopped at the most. It checks what
 * the address says against the person's own order and the cart, so it is gone as soon as it is no longer true.
 */
export async function AgainNotice({ number, full, lines }: { number: string; full: string[]; lines: CartLine[] }) {
  const user = await getUser()
  const order = user && (await getOrderOf(user.id, number))
  if (!order) return null
  const [t, format, products] = await Promise.all([getTranslations('Cart'), getFormatter(), getProducts()])
  const onSale = new Set(products.map(({ id }) => id))
  const copies = new Map(lines.map((line) => [line.productId, line.copies]))
  const back = order.lines.filter(({ productId }) => onSale.has(productId))
  if (back.length === 0 || back.some(({ productId }) => !copies.has(productId))) return null
  const gone = order.lines.filter(({ productId }) => !onSale.has(productId))
  const stopped = back.filter(({ productId }) => full.includes(productId) && copies.get(productId) === MAX_COPIES)
  const named = (found: CartLine[]) => ({ count: found.length, names: format.list(found.map(({ name }) => name)) })
  const title = t('again', { number: String(order.number) })
  const missing = [gone.length > 0 && t('againGone', named(gone)), stopped.length > 0 && t('againFull', named(stopped))].filter((each) => each !== false)
  return (
    <Alert variant="success" appearance="outline-tone">
      {/* No live role: a region that arrives with its text is often not read. */}
      <Announce text={[title, ...missing].join(' ')} />
      <AlertTitle>{title}</AlertTitle>
      {missing.length > 0 && (
        <AlertDescription>
          {missing.map((each) => (
            <span key={each} className="block text-foreground">
              {each}
            </span>
          ))}
        </AlertDescription>
      )}
    </Alert>
  )
}
