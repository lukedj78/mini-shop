import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { safeDestination } from '@/lib/auth/destination'
import { requireUser } from '@/lib/queries/session'
import { CreatePasskey } from '../_components/create-passkey'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Passkey'))('create') }
}

export default async function PasskeyPage({ searchParams }: PageProps<'/[locale]/passkey'>) {
  const next = safeDestination((await searchParams).next)
  await requireUser(next)
  const t = await getTranslations('Passkey')
  return (
    <PageBody>
      <PageTitle>{t('title')}</PageTitle>
      <CreatePasskey next={next} />
    </PageBody>
  )
}
