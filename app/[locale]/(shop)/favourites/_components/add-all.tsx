'use client'

import { useTranslations } from 'next-intl'
import { useAction } from '@/components/shop/action'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addFavourites } from '@/lib/server/cart'
import { useGoneNotice } from '../../_components/gone-notice'

/** Puts in the cart every favourite that isn't there. The cart opens and says what was added. */
export function AddAll({ projects }: { projects: { id: string; name: string }[] }) {
  const t = useTranslations('Favourites')
  const tCatalogue = useTranslations('Catalogue')
  const goneNotice = useGoneNotice()
  const [adding, run] = useAction({ once: true })
  const addAll = async () => {
    goneNotice.clear()
    const answer = await addFavourites(projects)
    // The cart is opening. Otherwise nothing was left to add: the reason is said here, by name.
    const gone = answer?.gone ?? []
    gone.forEach(goneNotice.add)
    if (gone.length > 0) announce(gone.map((name) => tCatalogue('gone', { name })).join(' '))
  }
  return (
    <Button variant="outline" pending={adding} onClick={() => run(addAll)}>
      {t('addAll')}
    </Button>
  )
}
