'use client'

import { useEffect } from 'react'
import { noticeUpdate, whichPage } from '@/components/shop/action'
import { forgetOthers } from '@/components/shop/unsent-review'
import { useRouter } from '@/i18n/navigation'
import { currentAccount } from '@/lib/server/assistant'

/**
 * Draws the page again when the person comes back to this tab or window after signing in or out in another one. The header then
 * names the right account, and the assistant starts a new conversation.
 */
export function AccountWatch({ account }: { account: string | null }) {
  const router = useRouter()
  useEffect(() => {
    if (account) forgetOthers(account)
  }, [account])
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== 'visible') return
      const from = whichPage()
      const now = await currentAccount().catch((error) => {
        noticeUpdate(error, from)
        return account
      })
      if (now !== account) router.refresh()
    }
    document.addEventListener('visibilitychange', check)
    // Two windows side by side are both visible: only the focus moves.
    window.addEventListener('focus', check)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [account, router])
  return null
}
