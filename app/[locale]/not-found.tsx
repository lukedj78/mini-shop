import { useTranslations } from 'next-intl'
import { EmptyPlate } from '@/components/shop/empty-plate'
import { PageBody } from '@/components/shop/page-body'

export default function NotFound() {
  const t = useTranslations('NotFound')
  return (
    <PageBody>
      <EmptyPlate title={t('title')} text={t('text')} action={t('action')} />
    </PageBody>
  )
}
