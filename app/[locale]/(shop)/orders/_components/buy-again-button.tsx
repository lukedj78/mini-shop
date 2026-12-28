'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { buyAgain } from '@/lib/server/cart'

export function BuyAgainButton({ number }: { number: number }) {
  const t = useTranslations('Orders')
  const [adding, start] = useTransition()
  return (
    <Button
      variant="outline"
      size="md"
      pending={adding}
      onClick={() =>
        start(async () => {
          const result = await buyAgain(number)
          announce(result.ok ? t('againDone') : t('againGone'))
        })
      }
    >
      {t('again')}
    </Button>
  )
}
