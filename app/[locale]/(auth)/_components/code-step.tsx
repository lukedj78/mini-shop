'use client'

import { useTranslations } from 'next-intl'
import { useState, useTransition, type ReactNode } from 'react'
import { z } from 'zod'
import { noticeUpdate, whichPage } from '@/components/shop/action'
import { FormColumns } from '@/components/shop/form-page'
import { PageTitle } from '@/components/shop/page-body'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { announce } from '@/lib/a11y/announcer'
import { useFieldContext, useFieldMessage, useShopForm } from '@/lib/forms'
import { enterWithCode, requestCode, type AccessRequest } from '@/lib/server/access'

const DIGITS = [0, 1, 2, 3, 4, 5]

type CodeStepProps = { request: AccessRequest; next: string; inbox: ReactNode; onBack: () => void }

export function CodeStep({ request, next, inbox, onBack }: CodeStepProps) {
  const t = useTranslations('Access')
  const tForm = useTranslations('Form')
  const [resending, startResending] = useTransition()
  const [refusal, setRefusal] = useState<'emailTaken' | 'emailUnknown' | 'notSent' | null>(null)
  const creating = request.name !== undefined
  const form = useShopForm({
    schema: z.object({ code: z.string().regex(/^\d{6}$/, t('codeWrong')) }),
    defaultValues: { code: '' },
    submit: async ({ code }) => {
      // A good code never comes back here: the action moves on to the next page.
      const { reason } = await enterWithCode({ ...request, code, next })
      return { code: t(reason) }
    },
  })

  return (
    <>
      <PageTitle>{t('codeTitle')}</PageTitle>
      <FormColumns
        form={
          <form.AppForm>
            <form.Form className="flex flex-col gap-row">
              {refusal && (
                <Alert variant="destructive" role="alert">
                  <AlertTitle>{refusal === 'notSent' ? tForm(refusal) : t(refusal)}</AlertTitle>
                </Alert>
              )}
              <p>{t('codeFor', { email: request.email })}</p>
              <form.AppField name="code">{() => <CodeField label={t('code')} />}</form.AppField>
              <form.SubmitButton className="w-full" data-agent-confirm={creating ? t('createConfirm', { email: request.email }) : undefined}>
                {creating ? t('confirm') : t('enter')}
              </form.SubmitButton>
              <div className="flex flex-wrap gap-x-panel">
                <Button
                  variant="link-ink"
                  className="min-h-11"
                  pending={resending}
                  onClick={() =>
                    startResending(async () => {
                      const from = whichPage()
                      const result = await requestCode(request).catch((error) => ({ ok: false, reason: noticeUpdate(error, from) ? null : 'notSent' }) as const)
                      if (!result.ok) return setRefusal(result.reason === 'invalid' ? 'emailUnknown' : result.reason)
                      setRefusal(null)
                      form.reset()
                      announce(t('anotherSent'))
                    })
                  }
                >
                  {t('another')}
                </Button>
                <Button variant="link-ink" className="min-h-11" onClick={onBack}>
                  {t('changeEmail')}
                </Button>
              </div>
            </form.Form>
          </form.AppForm>
        }
        aside={inbox}
      />
    </>
  )
}

/** Six boxes for one code. A browser's agent doesn't see it: typing the code stays with the person. */
function CodeField({ label }: { label: string }) {
  const field = useFieldContext<string>()
  const message = useFieldMessage()
  return (
    <Field name={field.name} invalid={Boolean(message)} data-agent-hidden="">
      <FieldLabel>{label}</FieldLabel>
      <InputOTP autoFocus maxLength={6} value={field.state.value} onValueChange={(value) => field.handleChange(value)}>
        <InputOTPGroup>
          {DIGITS.map((index) => (
            <InputOTPSlot key={index} index={index} className="h-15 md:min-w-13" />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {message && <FieldError match>{message}</FieldError>}
    </Field>
  )
}
