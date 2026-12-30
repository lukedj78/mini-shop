'use client'

import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { ButtonLink } from '@/components/shop/button-link'
import { readSort, readTime, viewHref, type View } from '@/lib/shop/catalogue'

// The last catalogue seen in this tab and nowhere else: closing it forgets the choice, and the address of a project stays clean.
const KEY = 'last-catalogue'

/** Beside the catalogue: what is on the page is what a project's page goes back to. */
export function RememberCatalogue({ view }: { view: View }) {
  const query = new URLSearchParams(viewHref(view).query).toString()
  useEffect(() => {
    // A browser can refuse to store anything: the way back is then the whole catalogue.
    try {
      sessionStorage.setItem(KEY, query)
    } catch {}
  }, [query])
  return null
}

const read = () => {
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

const never = () => () => {}

/** Back to the catalogue as it was left, at this project. The server can't know how: until the page is ready it is the whole one. */
export function BackToCatalogue({ productId, children }: { productId: string; children: ReactNode }) {
  const kept = new URLSearchParams(useSyncExternalStore(never, read, () => ''))
  const view = { sort: readSort(kept.get('sort')), time: readTime(kept.get('time')), searched: kept.get('q') ?? '' }
  return (
    <ButtonLink href={{ ...viewHref(view), hash: productId }} variant="link-ink" className="min-h-11">
      {children}
    </ButtonLink>
  )
}
