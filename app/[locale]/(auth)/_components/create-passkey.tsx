'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAction } from '@/components/shop/action'
import { ButtonLink } from '@/components/shop/button-link'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useRouter } from '@/i18n/navigation'
import { authClient } from '@/lib/auth/client'

export function CreatePasskey({ next }: { next: string }) {
  const t = useTranslations('Passkey')
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const [creating, create] = useAction()
  return (
    <div className="flex max-w-120 flex-col gap-row">
      {failed && (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t('failed')}</AlertTitle>
          <AlertDescription>{t('failedText')}</AlertDescription>
        </Alert>
      )}
      <p className="text-subheading leading-subheading">{t('text')}</p>
      <Button
        variant="outline"
        className="w-full"
        pending={creating}
        onClick={() =>
          create(async () => {
            setFailed(false)
            const { error } = await authClient.passkey.addPasskey()
            if (error) return setFailed(true)
            router.replace(next)
          })
        }
      >
        {failed ? t('retry') : t('create')}
      </Button>
      <div>
        <ButtonLink variant="link-ink" className="min-h-11" href={next} replace>
          {t('later')}
        </ButtonLink>
      </div>
    </div>
  )
}
