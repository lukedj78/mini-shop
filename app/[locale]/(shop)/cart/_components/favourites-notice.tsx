import { getTranslations } from 'next-intl/server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Announce } from '@/lib/a11y/announcer'
import { getFavourites } from '@/lib/queries/shop'
import type { CartLine } from '@/lib/shop/cart'

/**
 * After «Add them all» among the favourites: how many went in, and how many were there. The address only brings the first
 * number: without every favourite in the cart, or with a number they can't give, it says nothing.
 */
export async function FavouritesNotice({ added, lines }: { added: number; lines: CartLine[] }) {
  const [t, favourites] = await Promise.all([getTranslations('Cart'), getFavourites()])
  const inCart = new Set(lines.map(({ productId }) => productId))
  const there = favourites.length - added
  if (favourites.length === 0 || !favourites.every(({ id }) => inCart.has(id)) || !Number.isInteger(added) || added < 0 || there < 0) return null
  const title = t('favourites', { added })
  const rest = added > 0 && there > 0 && t('favouritesThere', { count: there })
  return (
    <Alert variant="success" appearance="outline-tone">
      {/* No live role: a region that arrives with its text is often not read. */}
      <Announce text={rest ? `${title} ${rest}` : title} />
      <AlertTitle>{title}</AlertTitle>
      {rest && (
        <AlertDescription>
          <span className="block text-foreground">{rest}</span>
        </AlertDescription>
      )}
    </Alert>
  )
}
