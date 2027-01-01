'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAction } from '@/components/shop/action'
import { Thumbnail } from '@/components/shop/thumbnail'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@/components/ui/number-input'
import { changeCopies, removeProduct } from '@/lib/server/cart'
import type { CartLine } from '@/lib/shop/cart'

export function CartLineRow({ line }: { line: CartLine }) {
  const t = useTranslations('Cart')
  const format = useFormatter()
  const [removing, runRemoving] = useAction()
  const [saving, runSaving] = useAction()
  // What is being typed. An empty field is allowed while typing and goes back to the saved number on leaving it.
  const [typed, setTyped] = useState<number | null>(line.copies)
  // The last number sent. While it is on its way the page may still say an older one, which must not come back.
  const [sent, setSent] = useState(line.copies)
  const [shown, setShown] = useState(line.copies)
  if (shown !== line.copies && !saving) {
    setShown(line.copies)
    setSent(line.copies)
    setTyped(line.copies)
  }
  const { name, productId } = line

  const save = (copies: number | null) => {
    if (copies === null) return setTyped(sent)
    if (copies === sent) return
    setSent(copies)
    runSaving(
      () => changeCopies(productId, copies),
      // The cart still holds the number the page says.
      () => {
        setSent(line.copies)
        setTyped(line.copies)
      },
    )
  }

  return (
    <li className="flex flex-col gap-item border-t border-border py-row md:flex-row md:items-center md:gap-panel">
      <div className="flex min-w-0 flex-1 items-center gap-item md:gap-panel">
        <Thumbnail productId={productId} className="md:size-26" />
        <div className="min-w-0">
          <h2 className="text-heading-sm leading-heading-sm">{name}</h2>
          <p className="text-muted-foreground tabular-nums">{t('each', { price: format.number(line.unitPriceCents / 100, 'price') })}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-item md:gap-panel">
        <Field orientation="horizontal" className="w-auto items-center">
          <FieldLabel aria-label={t('copiesOf', { name })} className="sr-only">
            {t('copiesOf', { name })}
          </FieldLabel>
          <NumberInput
            min={1}
            max={99}
            // Not the page's: there "1.5" or "1,5" is fifteen, its thousands left out. In this one both are one and a half, and round to 2.
            locale="fr"
            value={typed}
            onValueChange={setTyped}
            onValueCommit={save}
          >
            <NumberInputGroup className="w-32">
              <NumberInputDecrement aria-label={t('fewer', { name })} />
              <NumberInputControl />
              <NumberInputIncrement aria-label={t('more', { name })} />
            </NumberInputGroup>
          </NumberInput>
        </Field>
        <Button
          variant="link-ink"
          className="min-h-11"
          pending={removing}
          aria-label={t('removeNamed', { name })}
          onClick={() => runRemoving(() => removeProduct(productId))}
        >
          {t('remove')}
        </Button>
        <p className="min-w-18 text-end text-heading-sm tabular-nums">{format.number(line.lineCents / 100, 'price')}</p>
      </div>
    </li>
  )
}
