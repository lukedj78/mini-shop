import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { requireUser } from '@/lib/queries/session'
import { SignOutButton } from './_components/sign-out-button'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Orders'))('title') }
}

export default async function OrdersPage() {
  await requireUser('/orders')
  const t = await getTranslations('Orders')
  return (
    <PageBody>
      <div className="flex items-center justify-between gap-item">
        <PageTitle>{t('title')}</PageTitle>
        <SignOutButton />
      </div>
    </PageBody>
  )
}
