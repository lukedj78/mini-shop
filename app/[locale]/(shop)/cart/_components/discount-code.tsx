'use client'

import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { useShopForm } from '@/lib/forms'
import { applyDiscount, removeDiscount } from '@/lib/server/cart'

export function DiscountCode({ applied, expired }: { applied: string | null; expired: string | null }) {
  const t = useTranslations('Cart')
  const [removing, start] = useTransition()
  if (!applied) {
    return (
      <div className="flex flex-col gap-item">
        {expired && <p role="status">{t('noLongerValid', { code: expired })}</p>}
        <CodeForm />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-item">
      <p role="status">{t('applied', { code: applied })}</p>
      <Button
        variant="link-ink"
        className="min-h-11"
        pending={removing}
        aria-label={t('removeCode', { code: applied })}
        onClick={() => start(async () => void (await removeDiscount()))}
      >
        {t('remove')}
      </Button>
    </div>
  )
}

function CodeForm() {
  const t = useTranslations('Cart')
  const form = useShopForm({
    schema: z.object({ code: z.string().trim().min(1, t('missing')) }),
    defaultValues: { code: '' },
    submit: async ({ code }) => {
      const result = await applyDiscount(code)
      if (!result.ok) return { code: t(result.reason) }
    },
  })
  return (
    <form.AppForm>
      <form.Form className="flex items-start gap-item">
        <form.AppField name="code">{(field) => <field.TextField label={t('codeLabel')} autoComplete="off" autoCapitalize="characters" />}</form.AppField>
        {/* As far down as the label is tall, so the button lines up with the field whether or not an error is under it. */}
        <form.SubmitButton className="mt-7">{t('apply')}</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}
