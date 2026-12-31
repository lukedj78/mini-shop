'use client'

import { useTranslations } from 'next-intl'
import { useOptimistic, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { announce } from '@/lib/a11y/announcer'
import { markFavourite } from '@/lib/server/favourites'
import { useGoneNotice } from './gone-notice'

/** The heart in the corner of a project's plate: full when the project is a favourite. */
export function FavouriteButton({ productId, name, marked }: { productId: string; name: string; marked: boolean }) {
  const t = useTranslations('Favourites')
  const [, start] = useTransition()
  // The heart answers at once; if the server refuses, it goes back by itself.
  const [shown, show] = useOptimistic(marked)
  const goneNotice = useGoneNotice()
  return (
    <Button
      variant="ghost"
      size="icon"
      className="absolute end-0 top-0"
      aria-label={t('mark', { name })}
      aria-pressed={shown}
      onClick={() => {
        goneNotice.clear()
        start(async () => {
          show(!shown)
          const result = await markFavourite(productId, !shown)
          // Either way the card leaves with the refreshed page.
          const gone = !result.ok || result.data.gone
          if (gone) goneNotice.add(name)
          announce(t(gone ? 'gone' : shown ? 'unmarked' : 'marked', { name }))
        })
      }}
    >
      <Icon name="heart" size={20} filled={shown} />
    </Button>
  )
}
