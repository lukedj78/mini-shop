import { useTranslations } from 'next-intl'
import { NavLink } from '@/components/shop/nav-link'
import { SORTS, type Sort } from '@/lib/shop/catalogue'

/** The orders the projects can be read in, as links: the choice is in the address. `searched`: the search stays. */
export function SortLinks({ sort, searched }: { sort: Sort; searched?: string }) {
  const t = useTranslations('Sort')
  return (
    <nav aria-labelledby="sort-label" className="grid grid-cols-[auto_auto] items-center justify-start gap-x-8 md:flex md:gap-x-7">
      <p id="sort-label" className="caption-label col-span-full mb-0.5 md:mb-0">
        {t('label')}
      </p>
      {SORTS.map((each) => (
        <NavLink
          key={each}
          // The shop's own order is the plain address.
          href={{ pathname: '/', query: { ...(searched && { q: searched }), ...(each !== 'shop' && { sort: each }) } }}
          scroll={false}
          aria-current={each === sort ? 'true' : undefined}
          className="whitespace-normal text-muted-foreground aria-[current=true]:text-foreground aria-[current=true]:underline aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-6"
        >
          {t(each)}
        </NavLink>
      ))}
    </nav>
  )
}
