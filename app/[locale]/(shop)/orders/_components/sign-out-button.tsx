'use client'

import { useTranslations } from 'next-intl'
import { useAction } from '@/components/shop/action'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/server/access'
import { forgetAllUnsent } from '@/components/shop/unsent-review'

export function SignOutButton() {
  const t = useTranslations('Orders')
  const [leaving, run] = useAction({ once: true })
  return (
    <Button
      variant="link-ink"
      className="min-h-11"
      pending={leaving}
      onClick={() => {
        // Who leaves on purpose leaves nothing written behind, as with the cart. Who could not leave still has it.
        const putBack = forgetAllUnsent()
        run(() => signOut(), putBack)
      }}
    >
      {t('signOut')}
    </Button>
  )
}
