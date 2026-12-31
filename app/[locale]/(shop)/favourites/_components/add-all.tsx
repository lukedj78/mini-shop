'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addFavourites } from '@/lib/server/cart'
import { useGoneNotice } from '../../_components/gone-notice'

/** Puts in the cart every favourite that isn't there. The cart opens and says what was added. */
export function AddAll({ projects }: { projects: { id: string; name: string }[] }) {
  const t = useTranslations('Favourites')
  const tCatalogue = useTranslations('Catalogue')
  const goneNotice = useGoneNotice()
  const [adding, start] = useTransition()
  const addAll = async () => {
    goneNotice.clear()
    const answer = await addFavourites(projects.map(({ id }) => id))
    // The cart is opening. Otherwise nothing was left to add: the reason is said here, by name.
    const names = projects.filter(({ id }) => answer?.gone.includes(id)).map(({ name }) => name)
    names.forEach(goneNotice.add)
    if (names.length > 0) announce(names.map((name) => tCatalogue('gone', { name })).join(' '))
  }
  return (
    <Button variant="outline" pending={adding} onClick={() => start(addAll)}>
      {t('addAll')}
    </Button>
  )
}
