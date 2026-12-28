import { useTranslations } from 'next-intl'
import { LocaleSwitch } from '@/components/shop/locale-switch'

export function SiteFooter() {
  const t = useTranslations('Footer')
  return (
    <footer data-surface="plate">
      <div className="flex flex-col justify-between gap-item px-item py-panel md:flex-row md:items-center md:px-panel">
        <p className="text-caption text-muted-foreground">{t('notice')}</p>
        <LocaleSwitch />
      </div>
    </footer>
  )
}
