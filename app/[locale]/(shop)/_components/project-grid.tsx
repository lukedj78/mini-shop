import Image from 'next/image'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ReadTool } from '@/components/agent/read-tool'
import { ButtonLink } from '@/components/shop/button-link'
import { Icon } from '@/components/ui/icon'
import { Link } from '@/i18n/navigation'
import { getScores } from '@/lib/queries/reviews'
import { getFavourites } from '@/lib/queries/shop'
import type { Product } from '@/lib/shop/catalogue'
import type { Score } from '@/lib/shop/reviews'
import { plainProject } from '@/lib/shop/plain'
import { AddButton } from './add-button'
import { FavouriteButton } from './favourite-button'

export async function ProjectGrid({ products }: { products: Product[] }) {
  const [t, format, locale, favourites, scores] = await Promise.all([getTranslations('Catalogue'), getFormatter(), getLocale(), getFavourites(), getScores()])
  const marked = new Set(favourites.map(({ id }) => id))
  return (
    <>
      <ReadTool
        name="read_catalogue"
        description="Reads every project on sale on this page, with price, print time and average rating out of 5. To add one to the cart, press its button."
        data={products.map((product) => plainProject(locale, product, scores.get(product.id)))}
      />
      {/* Each card takes four rows of the grid and shares them with those beside it: picture, words, price and Add,
          notice. A notice makes its row taller without moving the prices and buttons above it. The space between one
          card and the next is the card's own, as a gap of the grid would also part its rows. */}
      <ul className="-mb-panel grid grid-cols-2 gap-x-item narrow:grid-cols-1 md:-mb-section md:gap-x-panel lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} id={product.id} className="row-span-4 grid scroll-mt-row grid-cols-1 grid-rows-subgrid pb-panel md:pb-section">
            {/* A drawing's row can be taller than the plate. The row is centred on the plate, and so is the drawing; the
                empty box beside it keeps the row at least as tall as the plate, as the drawing's height is a share of it. */}
            <div
              data-surface="plate"
              className="relative grid h-45 content-center place-items-center overflow-hidden before:col-start-1 before:row-start-1 before:h-45 md:h-71 md:before:h-71"
            >
              <Image src={`/art/${product.id}.svg`} alt="" width={400} height={400} unoptimized className="col-start-1 row-start-1 h-2/3 max-h-54 w-auto max-w-7/8 object-contain md:max-h-85" />
              {/* The same address as the name under it: once is enough for the keyboard and for screen readers. */}
              <Link href={`/projects/${product.id}`} tabIndex={-1} aria-hidden className="absolute inset-0" />
              <FavouriteButton productId={product.id} name={product.name} marked={marked.has(product.id)} />
            </div>
            <div className="mt-snug flex flex-col gap-hair md:mt-item">
              <p className="caption-label text-muted-foreground">
                {t('printTime', { hours: Math.floor(product.printMinutes / 60), minutes: product.printMinutes % 60 })}
              </p>
              <h3 className="text-heading-sm leading-heading-sm">
                <Link href={`/projects/${product.id}`} className="text-foreground no-underline hover:underline">
                  {product.name}
                </Link>
              </h3>
              <p className="text-caption leading-snug text-muted-foreground">{product.description}</p>
              <ProjectScore productId={product.id} name={product.name} score={scores.get(product.id)} />
            </div>
            <AddButton
              productId={product.id}
              name={product.name}
              price={<p className="text-heading-sm tabular-nums">{format.number(product.priceCents / 100, 'price')}</p>}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

/** The average vote, which opens the reviews. Nothing for a project that has none. */
async function ProjectScore({ productId, name, score }: { productId: string; name: string; score?: Score }) {
  if (!score) return null
  const [t, format] = await Promise.all([getTranslations('Reviews'), getFormatter()])
  const said = { average: format.number(score.average, 'score'), count: score.count }
  return (
    <div className="flex items-center gap-1.5">
      <Icon name="star" size={18} filled />
      <ButtonLink href={`/projects/${productId}#recensioni`} variant="link-ink" className="min-h-11 wrap-anywhere tabular-nums" aria-label={t('cardNamed', { ...said, name })}>
        {t('card', said)}
      </ButtonLink>
    </div>
  )
}
