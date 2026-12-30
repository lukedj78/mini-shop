import { useTranslations } from 'next-intl'
import { NavLink } from '@/components/shop/nav-link'
import { SORTS, TIMES, viewHref, type View } from '@/lib/shop/catalogue'

/** The orders and the print times the projects can be seen in, as links: the choice is in the address, and choosing one keeps the others. */
export function ViewLinks({ view }: { view: View }) {
  const [tSort, tTime] = [useTranslations('Sort'), useTranslations('Time')]
  return (
    <div className="grid gap-item md:gap-tight">
      <Links id="sort-label" label={tSort('label')} links={SORTS.map((sort) => ({ text: tSort(sort), to: { ...view, sort }, current: sort === view.sort }))} />
      <Links id="time-label" label={tTime('label')} links={TIMES.map((time) => ({ text: tTime(time), to: { ...view, time }, current: time === view.time }))} />
    </div>
  )
}

function Links({ id, label, links }: { id: string; label: string; links: { text: string; to: View; current: boolean }[] }) {
  return (
    <nav aria-labelledby={id} className="grid grid-cols-[auto_auto] items-center justify-start gap-x-8 md:flex md:gap-x-7">
      <p id={id} className="caption-label col-span-full mb-0.5 md:mb-0">
        {label}
      </p>
      {links.map(({ text, to, current }) => (
        <NavLink
          key={text}
          href={viewHref(to)}
          scroll={false}
          aria-current={current ? 'true' : undefined}
          className="whitespace-normal text-muted-foreground aria-[current=true]:text-foreground aria-[current=true]:underline aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-6"
        >
          {text}
        </NavLink>
      ))}
    </nav>
  )
}
