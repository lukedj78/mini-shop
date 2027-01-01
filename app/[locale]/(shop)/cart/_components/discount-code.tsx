'use client'

import { useTranslations } from 'next-intl'
import { z } from 'zod'
import { useAction } from '@/components/shop/action'
import { Button } from '@/components/ui/button'
import { useShopForm } from '@/lib/forms'
import { applyDiscount, removeDiscount } from '@/lib/server/cart'

export function DiscountCode({ applied, expired }: { applied: string | null; expired: string | null }) {
  const t = useTranslations('Cart')
  const [removing, run] = useAction()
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
        onClick={() => run(() => removeDiscount())}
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
        <form.AppField name="code">
          {(field) => <field.TextField label={t('codeLabel')} autoComplete="off" autoCapitalize="characters" action={<form.SubmitButton>{t('apply')}</form.SubmitButton>} />}
        </form.AppField>
      </form.Form>
    </form.AppForm>
  )
}
