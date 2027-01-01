'use client'

import { useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'
import { useAction } from '@/components/shop/action'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addProduct } from '@/lib/server/cart'
import { useGoneNotice } from './gone-notice'

/**
 * The foot of a project's card: the price beside the button, and under them why a copy was not added. Two parts of the
 * card, not one, so that the grid can give the notice its own row, shared by the cards side by side.
 */
export function AddButton({ productId, name, price }: { productId: string; name: string; price: ReactNode }) {
  const t = useTranslations('Catalogue')
  const [adding, run] = useAction()
  const [full, setFull] = useState(false)
  const goneNotice = useGoneNotice()
  return (
    <>
      <div className="mt-snug flex flex-wrap items-center justify-between gap-tight self-end md:mt-item">
        {price}
        <Button
          variant="outline"
          size="md"
          pending={adding}
          aria-label={t('addNamed', { name })}
          onClick={() => {
            goneNotice.clear()
            run(async () => {
              const result = await addProduct(productId)
              setFull(!result.ok && result.reason === 'full')
              if (!result.ok && result.reason === 'unknown') goneNotice.add(name)
              announce(t(result.ok ? 'added' : result.reason === 'full' ? 'full' : 'gone', { name }))
            })
          }}
        >
          {t('add')}
        </Button>
      </div>
      {/* No live role: the announcer has already said it. */}
      {full && (
        <Alert variant="destructive" size="sm" className="mt-tight self-start">
          <AlertDescription>{t('full', { name })}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
