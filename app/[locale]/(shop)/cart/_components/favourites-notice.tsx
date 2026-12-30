import { getTranslations } from 'next-intl/server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Announce } from '@/lib/a11y/announcer'
import { getFavourites } from '@/lib/queries/shop'
import type { CartLine } from '@/lib/shop/cart'

/**
 * After «Add them all» among the favourites: how many went in, and how many were there. It checks what the address says
 * against the favourites and the cart, so it is gone as soon as one of the two changes.
 */
export async function FavouritesNotice({ added: addedText, there: thereText, lines }: { added: string; there: string; lines: CartLine[] }) {
  if (![addedText, thereText].every((text) => /^\d{1,4}$/.test(text))) return null
  const [added, there] = [Number(addedText), Number(thereText)]
  const [t, favourites] = await Promise.all([getTranslations('Cart'), getFavourites()])
  const inCart = new Set(lines.map(({ productId }) => productId))
  if (favourites.length === 0 || favourites.length !== added + there || !favourites.every(({ id }) => inCart.has(id))) return null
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
