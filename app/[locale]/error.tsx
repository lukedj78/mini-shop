'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { PageBody } from '@/components/shop/page-body'
import { Button } from '@/components/ui/button'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('Error')
  useEffect(() => console.error(error), [error])
  return (
    <PageBody>
      <h1 className="text-heading-lg leading-heading-lg font-light">{t('title')}</h1>
      <p>{t('text')}</p>
      {error.digest && <p className="text-muted-foreground">{t('digest', { digest: error.digest })}</p>}
      <div>
        <Button variant="outline" onClick={reset}>
          {t('retry')}
        </Button>
      </div>
    </PageBody>
  )
}
