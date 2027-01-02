'use client'

import { useTranslations } from 'next-intl'
import { unstable_isUnrecognizedActionError, unstable_rethrow, usePathname } from 'next/navigation'
import { useEffect, useRef, useSyncExternalStore, useTransition } from 'react'
import { Alert, AlertAction, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'

/** What the foot of the page says: the last press broke, or the shop changed under this page. */
type Notice = 'action' | 'updated' | null

let notice: Notice = null
const listeners = new Set<() => void>()

function setNotice(value: Notice) {
  // An old page stays old until it is loaded again, whatever is pressed next.
  if (notice === 'updated') return
  notice = value
  for (const listener of listeners) listener()
}

/** For who asks in another way, as a form does: what broke before is no longer the last word. */
export const forgetBroken = () => setNotice(null)

/**
 * After an update of the shop, a page that was already open asks for actions the new server doesn't have: trying again can
 * never work, and only loading the page again does. Says so at the foot of the page, and returns whether this was the fault.
 * `from` is the page the request was made on: a press that waited while another page opened asks that one for an action it
 * doesn't have either, and the shop is the same as before.
 */
export function noticeUpdate(error: unknown, from: string) {
  if (!unstable_isUnrecognizedActionError(error) || from !== whichPage()) return false
  setNotice('updated')
  return true
}

export const whichPage = () => window.location.pathname

export const reload = () => window.location.reload()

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
    setNotice(null)
    const from = whichPage()
    try {
      await action()
    } catch (error) {
      // A redirect from the action arrives as an error too, and Next needs it back.
      unstable_rethrow(error)
      console.error(error)
      undo?.()
      if (noticeUpdate(error, from)) return
      setNotice('action')
      announce(t('action'))
    }
  }
}

/**
 * The same, with whether the button is waiting. `once` is for a button whose action opens another page: the second press of a double click
 * comes before the button is drawn as waiting, and would be asked of the page that is opening.
 */
export function useAction({ once = false } = {}) {
  const attempt = useAttempt()
  const [pending, start] = useTransition()
  const leaving = useRef(false)
  const act = async (...request: Parameters<typeof attempt>) => {
    if (once && leaving.current) return
    leaving.current = true
    try {
      await attempt(...request)
    } finally {
      leaving.current = false
    }
  }
  return [pending, (...request: Parameters<typeof attempt>) => start(() => act(...request))] as const
}

/** Says that the last press did not go through, or that the page is older than the shop, at the foot of the screen wherever the page is scrolled. */
export function BrokenAction() {
  const t = useTranslations('Error')
  const shown = useSyncExternalStore(
    subscribe,
    () => notice,
    () => null,
  )
  const page = usePathname()
  useEffect(() => () => setNotice(null), [page])
  useEffect(() => {
    if (shown === 'updated') announce(t('updated'))
  }, [shown, t])
  if (!shown) return null
  return (
    <div className="sticky bottom-item z-10 mx-auto w-full max-w-300 px-item pb-item xl:px-0">
      {/* No live role: the announcer has already said it. */}
      <Alert variant="destructive" size="sm">
        <AlertDescription>{t(shown)}</AlertDescription>
        {shown === 'updated' && (
          <AlertAction placement="below">
            <Button variant="link-ink" className="min-h-11" onClick={reload}>
              {t('reload')}
            </Button>
          </AlertAction>
        )}
      </Alert>
    </div>
  )
}
