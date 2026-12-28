'use client'

import type { ReactNode } from 'react'
import { usePathname } from '@/i18n/navigation'

/** The header is dark on the home page, where it runs into the opening plate, and paper everywhere else. */
export function HeaderSurface({ children }: { children: ReactNode }) {
  const home = usePathname() === '/'
  return (
    <header data-surface={home ? 'plate' : undefined} className={home ? 'border-b border-border-muted' : 'border-b border-border'}>
      {children}
    </header>
  )
}
