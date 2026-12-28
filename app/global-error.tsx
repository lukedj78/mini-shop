'use client'

import './globals.css'
import { Button } from '@/components/ui/button'

/** The root layout itself failed, so there is no language, no provider and no header to rely on: it says it in both. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="it" data-theme="mini-shop">
      <body>
        <main className="flex flex-col items-start gap-row p-panel">
          <h1 className="text-heading">Qualcosa non ha funzionato</h1>
          <p lang="en">Something went wrong.</p>
          <Button variant="outline" onClick={reset}>
            Riprova
          </Button>
        </main>
      </body>
    </html>
  )
}
