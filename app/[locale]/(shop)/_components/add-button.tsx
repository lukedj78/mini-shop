'use client'

import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addProduct } from '@/lib/server/cart'
import { useGoneNotice } from './gone-notice'

export function AddButton({ productId, name }: { productId: string; name: string }) {
  const t = useTranslations('Catalogue')
  const [adding, start] = useTransition()
  const [full, setFull] = useState(false)
  const goneNotice = useGoneNotice()
  return (
    <>
      <Button
        variant="outline"
        size="md"
        pending={adding}
        aria-label={t('addNamed', { name })}
        onClick={() => {
          goneNotice.clear()
          start(async () => {
            const result = await addProduct(productId)
            setFull(!result.ok && result.reason === 'full')
            if (!result.ok && result.reason === 'unknown') goneNotice.add(name)
            announce(t(result.ok ? 'added' : result.reason === 'full' ? 'full' : 'gone', { name }))
          })
        }}
      >
        {t('add')}
      </Button>
      {/* No live role: the announcer has already said it. */}
      {full && (
        <Alert variant="destructive" size="sm">
          <AlertDescription>{t('full', { name })}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
