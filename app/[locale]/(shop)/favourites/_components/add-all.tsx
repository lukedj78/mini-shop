'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { addFavourites } from '@/lib/server/cart'

/** Puts in the cart every favourite that isn't there. The cart opens and says what was added. */
export function AddAll() {
  const t = useTranslations('Favourites')
  const [adding, start] = useTransition()
  return (
    <Button variant="outline" pending={adding} onClick={() => start(() => addFavourites())}>
      {t('addAll')}
    </Button>
  )
}
