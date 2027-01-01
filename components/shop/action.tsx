'use client'

import { useTranslations } from 'next-intl'
import { unstable_rethrow, usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore, useTransition } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { announce } from '@/lib/a11y/announcer'

let broken = false
const listeners = new Set<() => void>()

function setBroken(value: boolean) {
  broken = value
  for (const listener of listeners) listener()
}

/** For who asks in another way, as a form does: what broke before is no longer the last word. */
export const forgetBroken = () => setBroken(false)

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/**
 * For a button that asks the shop something outside a form. A request that breaks on the way, with no network or for a
 * fault of the server, leaves the page as it is and says so at its foot: thrown on, it would put the error page in place
 * of everything. `undo` puts back what had already changed here.
 */
export function useAttempt() {
  const t = useTranslations('Error')
  return async (action: () => Promise<unknown>, undo?: () => void) => {
    setBroken(false)
    try {
      await action()
    } catch (error) {
      // A redirect from the action arrives as an error too, and Next needs it back.
      unstable_rethrow(error)
      console.error(error)
      undo?.()
      setBroken(true)
      announce(t('action'))
    }
  }
}

/** The same, with whether the button is waiting. */
export function useAction() {
  const attempt = useAttempt()
  const [pending, start] = useTransition()
  return [pending, (...request: Parameters<typeof attempt>) => start(() => attempt(...request))] as const
}

/** Says that the last press did not go through, at the foot of the screen wherever the page is scrolled. */
export function BrokenAction() {
  const t = useTranslations('Error')
  const shown = useSyncExternalStore(
    subscribe,
    () => broken,
    () => false,
  )
  const page = usePathname()
  useEffect(() => () => setBroken(false), [page])
  if (!shown) return null
  return (
    <div className="sticky bottom-item z-10 mx-auto w-full max-w-300 px-item pb-item xl:px-0">
      {/* No live role: the announcer has already said it. */}
      <Alert variant="destructive" size="sm">
        <AlertDescription>{t('action')}</AlertDescription>
      </Alert>
    </div>
  )
}
