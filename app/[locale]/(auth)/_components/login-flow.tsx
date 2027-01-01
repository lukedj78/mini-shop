'use client'

import { useStore } from '@tanstack/react-form'
import { useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'
import { z } from 'zod'
import { useAction } from '@/components/shop/action'
import { ButtonLink } from '@/components/shop/button-link'
import { FormColumns, PlatePanel } from '@/components/shop/form-page'
import { PageTitle } from '@/components/shop/page-body'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useRouter } from '@/i18n/navigation'
import { authClient } from '@/lib/auth/client'
import { sendForm, useShopForm } from '@/lib/forms'
import { requestCode, type AccessRequest } from '@/lib/server/access'
import { CodeStep } from './code-step'

const DEMO_EMAIL = 'ada@example.com'

export function LoginFlow({ next, inbox }: { next: string; inbox: ReactNode }) {
  const t = useTranslations('Access')
  const [request, setRequest] = useState<AccessRequest | null>(null)
  if (request) return <CodeStep request={request} next={next} inbox={inbox} onBack={() => setRequest(null)} />
  return (
    <>
      <PageTitle>{t('loginTitle')}</PageTitle>
      <EmailStep next={next} onSent={setRequest} />
    </>
  )
}

function EmailStep({ next, onSent }: { next: string; onSent: (request: AccessRequest) => void }) {
  const t = useTranslations('Access')
  const form = useShopForm({
    schema: z.object({ email: z.string().trim().min(1, t('emailMissing')).pipe(z.email(t('emailInvalid'))) }),
    defaultValues: { email: '' },
    submit: async ({ email }) => {
      const result = await requestCode({ email })
      if (!result.ok) return { email: t(result.reason === 'emailUnknown' ? 'emailUnknown' : 'emailInvalid') }
      onSent({ email: email.trim() })
    },
  })
  // While an email leaves, the box keeps it: an answer about another one would land under the wrong address.
  const sending = useStore(form.store, (state) => state.isSubmitting)
  return (
    <FormColumns
      form={
        <>
          <PasskeyButton next={next} />
          <form.AppForm>
            <form.Form className="flex flex-col gap-row">
              <form.AppField name="email">
                {(field) => <field.TextField label={t('email')} type="email" autoComplete="email" placeholder={t('emailExample')} readOnly={sending} />}
              </form.AppField>
              <form.SubmitButton className="w-full">{t('sendCode')}</form.SubmitButton>
            </form.Form>
          </form.AppForm>
          <p className="flex flex-wrap items-center gap-tight">
            {t('noAccount')}
            <ButtonLink variant="link-ink" className="min-h-11" href={{ pathname: '/register', query: { next } }}>
              {t('createOne')}
            </ButtonLink>
          </p>
        </>
      }
      aside={
        <PlatePanel title={t('demoTitle')} text={t('demoText')}>
          <p className="flex flex-col">
            <span className="caption-label text-muted-foreground">{t('email')}</span>
            {DEMO_EMAIL}
          </p>
          <div>
            <Button
              variant="outline"
              pending={sending}
              onClick={() => {
                // `pending` only shows: the button can still be pressed.
                if (form.state.isSubmitting) return
                form.setFieldValue('email', DEMO_EMAIL)
                sendForm(form)
              }}
            >
              {t('demoUse')}
            </Button>
          </div>
        </PlatePanel>
      }
    />
  )
}

function PasskeyButton({ next }: { next: string }) {
  const t = useTranslations('Access')
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const [entering, enter] = useAction()
  return (
    <div className="flex flex-col gap-item">
      {failed && (
        <Alert role="status">
          <AlertTitle>{t('noPasskey')}</AlertTitle>
        </Alert>
      )}
      <Button
        variant="outline"
        className="w-full"
        pending={entering}
        onClick={() =>
          enter(async () => {
            setFailed(false)
            // The browser says only that it didn't work, not whether there was no passkey or the person said no.
            const { error } = await authClient.signIn.passkey()
            if (error) return setFailed(true)
            router.replace(next)
            router.refresh()
          })
        }
      >
        {t('withPasskey')}
      </Button>
    </div>
  )
}
