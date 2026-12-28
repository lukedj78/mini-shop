'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { useState } from 'react'
import { z } from 'zod'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useShopForm } from '@/lib/forms'
import { pay } from '@/lib/server/checkout'
import { TEST_CARDS, testCard } from '@/lib/shop/payment'

type Props = { totalCents: number; discountCode: string | null; pageSeal: string | null; paymentKey: string }

export function PaymentForm({ totalCents, discountCode, pageSeal, paymentKey }: Props) {
  const t = useTranslations('Checkout')
  const total = useFormatter().number(totalCents / 100, 'price')
  // The page makes a new key every time it is drawn again. This attempt keeps the one it started with.
  const [key] = useState(paymentKey)
  const [refusal, setRefusal] = useState<'cardDeclined' | 'totalChanged' | null>(null)
  const form = useShopForm({
    // Checked here first, so the number of a real card typed by mistake never leaves the browser.
    schema: z.object({ card: z.string().trim().min(1, t('cardMissing')).refine(testCard, t('cardInvalid')) }),
    defaultValues: { card: '' },
    submit: async ({ card }) => {
      setRefusal(null)
      // A payment that goes through never comes back here: the action moves on to the order.
      const { reason } = await pay({ cardNumber: card, expectedTotalCents: totalCents, shownCode: discountCode, pageSeal, paymentKey: key })
      if (reason === 'cardInvalid') return { card: t('cardInvalid') }
      setRefusal(reason)
    },
  })
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-row">
        {refusal && (
          <Alert variant="destructive" role="alert">
            <AlertTitle>{refusal === 'totalChanged' ? t('totalChanged', { total }) : t('cardDeclined')}</AlertTitle>
            <AlertDescription>{refusal === 'totalChanged' ? t('totalChangedText') : t('cardDeclinedText')}</AlertDescription>
          </Alert>
        )}
        {/* An agent in the browser never reads or fills in a card: the person does. */}
        <div data-agent-hidden>
          <form.AppField name="card">
            {(field) => <field.TextField label={t('card')} inputMode="numeric" autoComplete="off" className="tabular-nums" />}
          </form.AppField>
        </div>
        <section aria-label={t('testCards')} data-agent-hidden>
          <h2 className="caption-label text-muted-foreground">{t('testCards')}</h2>
          <ul>
            {TEST_CARDS.map(({ number, accepted }) => (
              <li key={number} className="flex min-h-15 items-center justify-between gap-item border-b border-border-muted">
                <div>
                  <p className="whitespace-nowrap tabular-nums">{number}</p>
                  <p className="text-sm text-muted-foreground">{accepted ? t('accepted') : t('declined')}</p>
                </div>
                <Button variant="link-ink" className="min-h-11" aria-label={t('useCard', { number })} onClick={() => form.setFieldValue('card', number)}>
                  {t('use')}
                </Button>
              </li>
            ))}
          </ul>
        </section>
        <p className="text-sm text-muted-foreground">{t('notice')}</p>
        <form.SubmitButton className="w-full" data-agent-confirm={t('agentConfirm', { total })}>
          {t('pay', { total })}
        </form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}
