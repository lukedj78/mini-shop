'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/server/access'
import { forgetAllUnsent } from '@/components/shop/unsent-review'

export function SignOutButton() {
  const t = useTranslations('Orders')
  const [leaving, start] = useTransition()
  return (
    <Button
      variant="link-ink"
      className="min-h-11"
      pending={leaving}
      onClick={() => {
        // Who leaves on purpose leaves nothing written behind, as with the cart.
        forgetAllUnsent()
        start(() => signOut())
      }}
    >
      {t('signOut')}
    </Button>
  )
}
