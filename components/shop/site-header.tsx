import { useTranslations } from 'next-intl'
import { NavLink } from '@/components/shop/nav-link'

export function SiteHeader() {
  const t = useTranslations('Nav')
  return (
    <header className="border-b border-border">
      <div className="flex min-h-16 items-center justify-between gap-item px-item md:px-panel">
        <NavLink href="/">Mini Shop</NavLink>
        <nav aria-label={t('label')} className="flex gap-item md:gap-panel">
          <NavLink href="/">{t('catalog')}</NavLink>
        </nav>
      </div>
    </header>
  )
}
