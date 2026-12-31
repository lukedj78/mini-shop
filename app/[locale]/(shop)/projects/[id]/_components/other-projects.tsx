import Image from 'next/image'
import { getFormatter } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import type { Product } from '@/lib/shop/catalogue'

/** A few other projects under a heading, each one a way to its page. Nothing at all, heading included, when there are none. */
export async function OtherProjects({ heading, products }: { heading: string; products: Product[] }) {
  if (products.length === 0) return null
  const format = await getFormatter()
  return (
    <section className="flex flex-col gap-item md:gap-row">
      <h2 className="text-heading-lg leading-heading-lg font-light">{heading}</h2>
      <ul aria-label={heading} className="grid grid-cols-1 gap-item md:grid-cols-3 md:gap-panel">
        {products.map(({ id, name, priceCents }) => (
          <li key={id} className="relative flex items-center gap-item narrow:flex-col narrow:items-start md:flex-col md:items-stretch">
            <div data-surface="plate" className="grid size-27.5 flex-none grid-rows-1 place-items-center md:h-55 md:w-full">
              <Image src={`/art/${id}.svg`} alt="" width={400} height={400} unoptimized className="size-3/4 object-contain" />
            </div>
            <div className="flex min-w-0 flex-col gap-hair">
              <h3 className="text-heading-sm leading-heading-sm wrap-anywhere">
                {/* The whole card is the link: the drawing and the price too. */}
                <Link href={`/projects/${id}`} className="text-foreground no-underline after:absolute after:inset-0 hover:underline">
                  {name}
                </Link>
              </h3>
              <p className="text-muted-foreground tabular-nums">{format.number(priceCents / 100, 'price')}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
