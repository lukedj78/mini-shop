import { getTranslations } from 'next-intl/server'
import { Assistant } from '@/components/assistant/assistant'
import { AccountWatch } from '@/components/shop/account-watch'
import { HeaderSurface } from '@/components/shop/header-surface'
import { NavLink } from '@/components/shop/nav-link'
import { getUser } from '@/lib/queries/session'
import { getCurrentCart } from '@/lib/queries/shop'

export async function SiteHeader() {
  const [t, cart, user] = await Promise.all([getTranslations('Nav'), getCurrentCart(), getUser()])
  return (
    <HeaderSurface>
      <AccountWatch account={user?.id ?? null} />
      {/* On the narrowest phones the entries sit closer: a cart of three figures takes the room that is left. */}
      <div className="flex min-h-16 items-center justify-between gap-item px-item max-[360px]:gap-tight md:px-panel">
        <NavLink href="/">Mini Shop</NavLink>
        <nav aria-label={t('label')} className="flex gap-item max-[360px]:gap-tight md:gap-panel">
          <NavLink href="/" className="max-md:hidden">
            {t('catalog')}
          </NavLink>
          {/* A new account, or none, is a new conversation: the key throws the old one away. */}
          <Assistant key={user?.id ?? 'visitor'} />
          <NavLink href="/cart">{cart.copies > 0 ? t('cartCount', { count: cart.copies }) : t('cart')}</NavLink>
          {user ? <NavLink href="/orders">{t('orders')}</NavLink> : <NavLink href="/login">{t('login')}</NavLink>}
        </nav>
      </div>
    </HeaderSurface>
  )
}
