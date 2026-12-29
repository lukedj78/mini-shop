'use client'

import { useTranslations } from 'next-intl'
import { createContext, use, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'

type Notice = { clear: () => void; add: (name: string) => void }

const GoneContext = createContext<Notice>({ clear: () => {}, add: () => {} })

/**
 * A press clears the notice, and an answer only adds its own project: the answer to a later press, made while this one
 * was on its way, takes nothing away.
 */
export const useGoneNotice = () => use(GoneContext)

/**
 * Why a project that left the sale was not added. Outside the grid, as its card goes with it (the whole grid too, from
 * a search with one result), and at the foot of the screen wherever the page is scrolled.
 */
export function GoneNotice({ children }: { children: React.ReactNode }) {
  const t = useTranslations('Catalogue')
  const [gone, setGone] = useState<string[]>([])
  const [notice] = useState<Notice>(() => ({
    clear: () => setGone([]),
    add: (name) => setGone((names) => (names.includes(name) ? names : [...names, name])),
  }))
  return (
    <GoneContext value={notice}>
      {children}
      {/* No live role: the announcer has already said it. */}
      {gone.length > 0 && (
        <div className="sticky bottom-item z-10">
          <Alert variant="destructive" size="sm">
            <AlertDescription>
              {gone.map((name) => (
                <p key={name}>{t('gone', { name })}</p>
              ))}
            </AlertDescription>
          </Alert>
        </div>
      )}
    </GoneContext>
  )
}
