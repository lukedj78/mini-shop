import { getTranslations } from 'next-intl/server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Announce } from '@/lib/a11y/announcer'
import { getFavourites } from '@/lib/queries/shop'
import type { CartLine } from '@/lib/shop/cart'

/**
 * After «Add them all» among the favourites: how many went in, how many were there and how many left the sale. It checks what the address says
 * against the favourites and the cart, so it is gone as soon as one of the two changes.
 */
export async function FavouritesNotice({ added: addedText, there: thereText, gone: goneText, lines }: { added: string; there: string; gone: string; lines: CartLine[] }) {
  if (![addedText, thereText, goneText].every((text) => /^\d{1,4}$/.test(text))) return null
  const [added, there, gone] = [Number(addedText), Number(thereText), Number(goneText)]
  const [t, favourites] = await Promise.all([getTranslations('Cart'), getFavourites()])
  const inCart = new Set(lines.map(({ productId }) => productId))
  if (favourites.length === 0 || favourites.length !== added + there || !favourites.every(({ id }) => inCart.has(id))) return null
  const title = t('favourites', { added })
  const rest = [added > 0 && there > 0 && t('favouritesThere', { count: there }), gone > 0 && t('favouritesGone', { count: gone })].filter((each) => each !== false)
  return (
    <Alert variant="success" appearance="outline-tone">
      {/* No live role: a region that arrives with its text is often not read. */}
      <Announce text={[title, ...rest].join(' ')} />
      <AlertTitle>{title}</AlertTitle>
      {rest.length > 0 && (
        <AlertDescription>
          {rest.map((each) => (
            <span key={each} className="block text-foreground">
              {each}
            </span>
          ))}
        </AlertDescription>
      )}
    </Alert>
  )
}
