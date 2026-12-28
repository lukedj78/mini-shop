import Image from 'next/image'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ReadTool } from '@/components/agent/read-tool'
import { getProducts } from '@/lib/queries/shop'
import { plainProject } from '@/lib/shop/plain'
import { AddButton } from './add-button'

export async function Catalogue() {
  const [t, format, locale, products] = await Promise.all([getTranslations('Catalogue'), getFormatter(), getLocale(), getProducts()])
  return (
    <>
      <ReadTool
        name="read_catalogue"
        description="Reads every project on sale on this page, with price and print time. To add one to the cart, press its button."
        data={products.map((product) => plainProject(locale, product))}
      />
      <div id="progetti" className="flex scroll-mt-row flex-col justify-between gap-tight md:flex-row md:items-baseline">
        <h2 className="text-heading-lg leading-heading-lg font-light">{t('title', { count: products.length })}</h2>
        <p className="text-muted-foreground">{t('perCopy')}</p>
      </div>
      <ul className="grid grid-cols-2 gap-x-item gap-y-panel md:gap-x-panel md:gap-y-section lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} id={product.id} className="flex scroll-mt-row flex-col gap-snug md:gap-item">
            <div data-surface="plate" className="grid h-45 place-items-center overflow-hidden md:h-71">
              <Image src={`/art/${product.id}.svg`} alt="" width={400} height={400} unoptimized className="h-2/3 w-auto max-w-7/8 object-contain" />
            </div>
            <div className="flex flex-1 flex-col gap-hair">
              <p className="caption-label text-muted-foreground">
                {t('printTime', { hours: Math.floor(product.printMinutes / 60), minutes: product.printMinutes % 60 })}
              </p>
              <h3 className="text-heading-sm leading-heading-sm">{product.name}</h3>
              <p className="text-caption leading-snug text-muted-foreground">{product.description}</p>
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
