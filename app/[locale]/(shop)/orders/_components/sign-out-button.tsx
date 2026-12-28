'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/server/access'

export function SignOutButton() {
  const t = useTranslations('Orders')
  const [leaving, start] = useTransition()
  return (
    <Button
      variant="link-ink"
      className="min-h-11"
      pending={leaving}
      onClick={() => start(() => signOut())}
    >
      {t('signOut')}
    </Button>
  )
}
