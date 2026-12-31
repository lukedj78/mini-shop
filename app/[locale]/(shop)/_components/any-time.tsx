import { useTranslations } from 'next-intl'
import { ButtonLink } from '@/components/shop/button-link'
import { viewHref, type View } from '@/lib/shop/catalogue'

/** Takes the print time off, and keeps the search and the order. */
export function AnyTime({ view }: { view: View }) {
  const t = useTranslations('Time')
  return (
    <ButtonLink href={viewHref({ ...view, time: 'all' })} variant="link-ink" className="min-h-11 self-start">
      {t('clear')}
    </ButtonLink>
  )
}
