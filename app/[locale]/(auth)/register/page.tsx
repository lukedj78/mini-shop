import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { PageBody } from '@/components/shop/page-body'
import { redirect } from '@/i18n/navigation'
import { safeDestination } from '@/lib/auth/destination'
import { getUser } from '@/lib/queries/session'
import { Inbox } from '../_components/inbox'
import { RegisterFlow } from '../_components/register-flow'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Access'))('registerTitle') }
}

export default async function RegisterPage({ searchParams }: PageProps<'/[locale]/register'>) {
  const next = safeDestination((await searchParams).next)
  if (await getUser()) redirect({ href: next, locale: await getLocale() })
  return (
    <PageBody>
      <RegisterFlow next={next} inbox={<Inbox />} />
    </PageBody>
  )
}
