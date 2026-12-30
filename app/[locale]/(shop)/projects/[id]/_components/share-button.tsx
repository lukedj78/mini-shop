'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { announce } from '@/lib/a11y/announcer'

/** How long the button says that the address is copied. */
const SAID_FOR = 4000

/**
 * Hands the project's address to somebody else: the device's own sharing on a phone or a tablet, the clipboard on a
 * computer. Where neither works the address is shown, to be copied by hand. Nobody counts what is shared.
 */
export function ShareButton({ path, name }: { path: string; name: string }) {
  const t = useTranslations('Share')
  const [state, setState] = useState<'idle' | 'copied' | 'shown'>('idle')
  const [address, setAddress] = useState('')
  const sharing = useRef(false)
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (state === 'shown') field.current?.select()
    if (state !== 'copied') return
    const timer = setTimeout(() => setState('idle'), SAID_FOR)
    return () => clearTimeout(timer)
  }, [state])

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
      setState('copied')
      announce(t('copied'))
    } catch {
      setAddress(url)
      setState('shown')
      // Already there from the press before.
      field.current?.select()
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
