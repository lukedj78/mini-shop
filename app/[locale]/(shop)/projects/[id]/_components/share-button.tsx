'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { announce } from '@/lib/a11y/announcer'

/** How long the button says that the address is copied. */
const SAID_FOR = 4000

const IDLE = { state: 'idle', address: '' } as const

/**
 * Hands the project's address to somebody else: the device's own sharing on a phone or a tablet, the clipboard on a
 * computer. Where neither works the address is shown, to be copied by hand. Nobody counts what is shared.
 */
export function ShareButton({ path, name }: { path: string; name: string }) {
  const t = useTranslations('Share')
  const [result, setResult] = useState<{ state: 'idle' | 'copied' | 'shown'; address: string }>(IDLE)
  const { state, address } = result
  const sharing = useRef(false)
  const field = useRef<HTMLInputElement>(null)

  // On every press, not only when the state changes: the time starts again, and the address is selected again.
  useEffect(() => {
    if (result.state === 'shown') {
      field.current?.focus()
      field.current?.select()
    }
    if (result.state !== 'copied') return
    const timer = setTimeout(() => setResult(IDLE), SAID_FOR)
    return () => clearTimeout(timer)
  }, [result])

  async function share() {
    const url = new URL(path, window.location.origin).href
    // The first finger's device: a laptop with a touch screen has a mouse too, and copies.
    if ('share' in navigator && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: name, url })
        return
      } catch (error) {
        // Closed without sending: what the person wanted. Anything else: the address is copied instead.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      // Missing where the page isn't on a safe address, refused where the browser says so.
      await navigator.clipboard.writeText(url)
      setResult({ state: 'copied', address: url })
      announce(t('copied'))
    } catch {
      setResult({ state: 'shown', address: url })
    }
  }

  return (
    <>
      <Button
        variant="link-ink"
        className="min-h-11 justify-self-start"
        onClick={async () => {
          // A second press while the device's sharing is open would be an error.
          if (sharing.current) return
          sharing.current = true
          await share()
          sharing.current = false
        }}
      >
        {t(state === 'copied' ? 'copied' : 'share')}
      </Button>
      {state === 'shown' && (
        <Field className="max-w-140">
          <FieldLabel>{t('byHand')}</FieldLabel>
          <Input ref={field} readOnly value={address} onFocus={(event) => event.currentTarget.select()} />
        </Field>
      )}
    </>
  )
}
