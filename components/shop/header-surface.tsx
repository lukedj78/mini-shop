'use client'

import { useSearchParams } from 'next/navigation'
import type { ReactNode } from 'react'
import { usePathname } from '@/i18n/navigation'

/** The header is dark where it runs into the opening plate: on the home page, unless it shows a search. */
export function HeaderSurface({ children }: { children: ReactNode }) {
  const searched = useSearchParams().get('q')?.trim()
  const home = usePathname() === '/' && !searched
  return (
    <header data-surface={home ? 'plate' : undefined} className={home ? 'border-b border-border-muted' : 'border-b border-border'}>
      {children}
    </header>
  )
}
