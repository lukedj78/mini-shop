import { useTranslations } from 'next-intl'
import { EmptyPlate } from '@/components/shop/empty-plate'

/** The shop's own, inside this page's layout: see there. */
export default function ProjectNotFound() {
  const t = useTranslations('NotFound')
  return <EmptyPlate title={t('title')} text={t('text')} action={t('action')} />
}
