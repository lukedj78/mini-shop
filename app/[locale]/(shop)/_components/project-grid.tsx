import Image from 'next/image'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ReadTool } from '@/components/agent/read-tool'
import { ButtonLink } from '@/components/shop/button-link'
import { Icon } from '@/components/ui/icon'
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
        description="Reads every project on sale on this page, with price and print time. To add one to the cart, press its button."
        data={products.map((product) => plainProject(locale, product))}
      />
      <ul className="grid grid-cols-2 gap-x-item gap-y-panel md:gap-x-panel md:gap-y-section lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} id={product.id} className="flex scroll-mt-row flex-col gap-snug md:gap-item">
            <div data-surface="plate" className="relative grid h-45 place-items-center overflow-hidden md:h-71">
              <Image src={`/art/${product.id}.svg`} alt="" width={400} height={400} unoptimized className="h-2/3 w-auto max-w-7/8 object-contain" />
              <FavouriteButton productId={product.id} name={product.name} marked={marked.has(product.id)} />
            </div>
            <div className="flex flex-1 flex-col gap-hair">
              <p className="caption-label text-muted-foreground">
                {t('printTime', { hours: Math.floor(product.printMinutes / 60), minutes: product.printMinutes % 60 })}
              </p>
              <h3 className="text-heading-sm leading-heading-sm">{product.name}</h3>
              <p className="text-caption leading-snug text-muted-foreground">{product.description}</p>
              <ProjectScore productId={product.id} name={product.name} score={scores.get(product.id)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-tight">
              <p className="text-heading-sm tabular-nums">{format.number(product.priceCents / 100, 'price')}</p>
              <AddButton productId={product.id} name={product.name} />
            </div>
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
      <ButtonLink href={`/projects/${productId}/reviews`} variant="link-ink" className="min-h-11 whitespace-normal tabular-nums" aria-label={t('cardNamed', { ...said, name })}>
        {t('card', said)}
      </ButtonLink>
    </div>
  )
}
