'use client'

import { useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'
import { z } from 'zod'
import { ButtonLink } from '@/components/shop/button-link'
import { FormColumns, PlatePanel } from '@/components/shop/form-page'
import { PageTitle } from '@/components/shop/page-body'
import { useShopForm } from '@/lib/forms'
import { requestCode } from '@/lib/server/access'
import { CodeStep } from './code-step'

type Details = { name: string; email: string }

export function RegisterFlow({ next, inbox }: { next: string; inbox: ReactNode }) {
  const t = useTranslations('Access')
  // Kept while the code is being typed, so "change email" finds the form as it was.
  const [details, setDetails] = useState<Details>({ name: '', email: '' })
  const [sent, setSent] = useState(false)
  if (sent) return <CodeStep request={details} next={next} inbox={inbox} onBack={() => setSent(false)} />
  return (
    <>
      <PageTitle>{t('registerTitle')}</PageTitle>
      <FormColumns
        form={
          <DetailsForm
            initial={details}
            next={next}
            onSent={(values) => {
              setDetails(values)
              setSent(true)
            }}
          />
        }
        aside={<PlatePanel title={t('madeUpTitle')} text={t('madeUpText')} />}
      />
    </>
  )
}

function DetailsForm({ initial, next, onSent }: { initial: Details; next: string; onSent: (details: Details) => void }) {
  const t = useTranslations('Access')
  const form = useShopForm({
    schema: z.object({
      name: z.string().trim().min(1, t('nameMissing')).max(80, t('nameLong')),
      email: z
        .string()
        .trim()
        .min(1, t('emailMissing'))
        .pipe(z.email(t('emailDomain')).refine((value) => value.toLowerCase().endsWith('@example.com'), t('emailDomain'))),
    }),
    defaultValues: initial,
    submit: async (values) => {
      const details = { name: values.name.trim(), email: values.email.trim() }
      const result = await requestCode(details)
      if (!result.ok) return { email: t(result.reason === 'emailTaken' ? 'emailTaken' : 'emailDomain') }
      onSent(details)
    },
  })
  return (
    <>
      <form.AppForm>
        <form.Form className="flex flex-col gap-row">
          <form.AppField name="name">{(field) => <field.TextField label={t('name')} autoComplete="name" />}</form.AppField>
          <form.AppField name="email">
            {(field) => <field.TextField label={t('email')} type="email" autoComplete="email" placeholder={t('emailExample')} />}
          </form.AppField>
          <form.SubmitButton className="w-full">{t('sendCode')}</form.SubmitButton>
        </form.Form>
      </form.AppForm>
      <p className="flex flex-wrap items-center gap-tight">
        {t('haveAccount')}
        <ButtonLink variant="link-ink" className="min-h-11" href={{ pathname: '/login', query: { next } }}>
          {t('goLogin')}
        </ButtonLink>
      </p>
    </>
  )
}
