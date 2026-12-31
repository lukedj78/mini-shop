'use client'

import { useEffect, useSyncExternalStore } from 'react'

let message = ''
const listeners = new Set<() => void>()

/** Tells screen readers about a change that didn't move the focus, like a cart total. */
export function announce(text: string) {
  // The same text twice is no change, so nothing would be read: an invisible character makes it one.
  message = message === text ? `${text}\u200b` : text
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Says what a page has to say as soon as it opens. */
export function Announce({ text }: { text: string }) {
  useEffect(() => announce(text), [text])
  return null
}

/** In the page from the start and empty: a region that arrives together with its text is often not read. */
export function Announcer() {
  const text = useSyncExternalStore(
    subscribe,
    () => message,
    () => '',
  )
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {text}
    </div>
  )
}
