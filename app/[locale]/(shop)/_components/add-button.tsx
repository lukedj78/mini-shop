'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addProduct } from '@/lib/server/cart'

export function AddButton({ productId, name }: { productId: string; name: string }) {
  const t = useTranslations('Catalogue')
  const [adding, start] = useTransition()
  return (
    <Button
      variant="outline"
      size="md"
      pending={adding}
      aria-label={t('addNamed', { name })}
      onClick={() =>
        start(async () => {
          const result = await addProduct(productId)
          announce(t(result.ok ? 'added' : result.reason === 'full' ? 'full' : 'gone', { name }))
        })
      }
    >
      {t('add')}
    </Button>
  )
}
