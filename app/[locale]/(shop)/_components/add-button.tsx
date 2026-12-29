'use client'

import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { addProduct } from '@/lib/server/cart'

export function AddButton({ productId, name }: { productId: string; name: string }) {
  const t = useTranslations('Catalogue')
  const [adding, start] = useTransition()
  const [refusal, setRefusal] = useState<'full' | 'gone' | null>(null)
  return (
    <>
      <Button
        variant="outline"
        size="md"
        pending={adding}
        aria-label={t('addNamed', { name })}
        onClick={() =>
          start(async () => {
            const result = await addProduct(productId)
            const refused = result.ok ? null : result.reason === 'full' ? 'full' : 'gone'
            setRefusal(refused)
            announce(t(refused ?? 'added', { name }))
          })
        }
      >
        {t('add')}
      </Button>
      {/* No live role: the announcer has already said it. */}
      {refusal && (
        <Alert variant="destructive" size="sm">
          <AlertDescription>{t(refusal, { name })}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
