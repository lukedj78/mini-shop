'use client'

import { useTranslations } from 'next-intl'
import { createContext, use, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'

const SayGone = createContext<(name: string | null) => void>(() => {})

/** Tells the notice which project has just turned out to be off sale, or null: the last press was not about one. */
export const useSayGone = () => use(SayGone)

/**
 * Why a project that left the sale was not added. Outside the grid, as its card goes with it (the whole grid too, from
 * a search with one result), and at the foot of the screen wherever the page is scrolled.
 */
export function GoneNotice({ children }: { children: React.ReactNode }) {
  const t = useTranslations('Catalogue')
  const [gone, setGone] = useState<string | null>(null)
  return (
    <SayGone value={setGone}>
      {children}
      {/* No live role: the announcer has already said it. */}
      {gone && (
        <div className="sticky bottom-item z-10">
          <Alert variant="destructive" size="sm">
            <AlertDescription>{t('gone', { name: gone })}</AlertDescription>
          </Alert>
        </div>
      )}
    </SayGone>
  )
}
