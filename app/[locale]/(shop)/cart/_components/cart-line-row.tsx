'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { Thumbnail } from '@/components/shop/thumbnail'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@/components/ui/number-input'
import { changeCopies, removeProduct } from '@/lib/server/cart'
import type { CartLine } from '@/lib/shop/cart'

export function CartLineRow({ line }: { line: CartLine }) {
  const t = useTranslations('Cart')
  const format = useFormatter()
  const [removing, startRemoving] = useTransition()
  const [, startSaving] = useTransition()
  // What is being typed. An empty field is allowed while typing and goes back to the saved number on leaving it.
  const [typed, setTyped] = useState<number | null>(line.copies)
  const [saved, setSaved] = useState(line.copies)
  if (saved !== line.copies) {
    setSaved(line.copies)
    setTyped(line.copies)
  }
  const { name, productId } = line

  return (
    <li className="flex flex-col gap-item border-t border-border py-row md:flex-row md:items-center md:gap-panel">
      <div className="flex min-w-0 flex-1 items-center gap-item md:gap-panel">
        <Thumbnail productId={productId} className="md:size-26" />
        <div className="min-w-0">
          <h2 className="text-heading-sm leading-heading-sm">{name}</h2>
          <p className="text-muted-foreground tabular-nums">{t('each', { price: format.number(line.unitPriceCents / 100, 'price') })}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-item md:gap-panel">
        <Field orientation="horizontal" className="w-auto items-center">
          <FieldLabel aria-label={t('copiesOf', { name })} className="sr-only">
            {t('copiesOf', { name })}
          </FieldLabel>
          <NumberInput
            min={1}
            max={99}
            value={typed}
            onValueChange={setTyped}
            onValueCommit={(copies) => {
              if (copies === null) setTyped(line.copies)
              else if (copies !== line.copies) startSaving(async () => void (await changeCopies(productId, copies)))
            }}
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
          onClick={() => startRemoving(async () => void (await removeProduct(productId)))}
        >
          {t('remove')}
        </Button>
        <p className="min-w-18 text-end text-heading-sm tabular-nums">{format.number(line.lineCents / 100, 'price')}</p>
      </div>
    </li>
  )
}
