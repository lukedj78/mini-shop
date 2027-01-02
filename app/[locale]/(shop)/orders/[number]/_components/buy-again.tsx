'use client'

import { useTranslations } from 'next-intl'
import { useAction } from '@/components/shop/action'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { buyOrderAgain } from '@/lib/server/cart'

/** Puts the order in the cart again. The cart opens and says what was added. */
export function BuyAgain({ number }: { number: number }) {
  const t = useTranslations('Orders')
  const [adding, run] = useAction({ once: true })
  return (
    <div className="flex flex-col gap-tight">
      <Button
        variant="outline"
        className="w-full"
        pending={adding}
        onClick={() =>
          run(async () => {
            const refusal = await buyOrderAgain(number)
            // The refreshed page has no button any more, but the sentence that explains it.
            if (refusal?.reason === 'gone') announce(t('againNone'))
          })
        }
      >
        {t('again')}
      </Button>
      <p className="text-sm text-muted-foreground">{t('againText')}</p>
    </div>
  )
}
