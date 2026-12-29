import Image from 'next/image'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ReadTool } from '@/components/agent/read-tool'
import { getFavourites } from '@/lib/queries/shop'
import type { Product } from '@/lib/shop/catalogue'
import { plainProject } from '@/lib/shop/plain'
import { AddButton } from './add-button'
import { FavouriteButton } from './favourite-button'

export async function ProjectGrid({ products }: { products: Product[] }) {
  const [t, format, locale, favourites] = await Promise.all([getTranslations('Catalogue'), getFormatter(), getLocale(), getFavourites()])
  const marked = new Set(favourites.map(({ id }) => id))
  return (
    <>
      <ReadTool
        name="read_catalogue"
        description="Reads every project on sale on this page, with price and print time. To add one to the cart, press its button."
        data={products.map((product) => plainProject(locale, product))}
      />
      {/* Each card takes four rows of the grid and shares them with those beside it: picture, words, price and Add,
          notice. A notice makes its row taller without moving the prices and buttons above it. The space between one
          card and the next is the card's own, as a gap of the grid would also part its rows. */}
      <ul className="-mb-panel grid grid-cols-2 gap-x-item md:-mb-section md:gap-x-panel lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} id={product.id} className="row-span-4 grid scroll-mt-row grid-cols-1 grid-rows-subgrid pb-panel md:pb-section">
            <div data-surface="plate" className="relative grid h-45 place-items-center overflow-hidden md:h-71">
              <Image src={`/art/${product.id}.svg`} alt="" width={400} height={400} unoptimized className="h-2/3 w-auto max-w-7/8 object-contain" />
              <FavouriteButton productId={product.id} name={product.name} marked={marked.has(product.id)} />
            </div>
            <div className="mt-snug flex flex-col gap-hair md:mt-item">
              <p className="caption-label text-muted-foreground">
                {t('printTime', { hours: Math.floor(product.printMinutes / 60), minutes: product.printMinutes % 60 })}
              </p>
              <h3 className="text-heading-sm leading-heading-sm">{product.name}</h3>
              <p className="text-caption leading-snug text-muted-foreground">{product.description}</p>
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
