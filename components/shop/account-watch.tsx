'use client'

import { useEffect } from 'react'
import { useRouter } from '@/i18n/navigation'
import { currentAccount } from '@/lib/server/assistant'

/**
 * Draws the page again when the person comes back to this tab after signing in or out in another one. The header then
 * names the right account, and the assistant starts a new conversation.
 */
export function AccountWatch({ account }: { account: string | null }) {
  const router = useRouter()
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState === 'visible' && (await currentAccount().catch(() => account)) !== account) router.refresh()
    }
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [account, router])
  return null
}
