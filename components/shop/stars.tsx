'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { Rating } from '@/components/ui/rating'

/** A vote to read, not to give. `decorative`: the number is written beside it. */
export function Stars({ value, decorative = false }: { value: number; decorative?: boolean }) {
  const t = useTranslations('Reviews')
  const format = useFormatter()
  return (
    <Rating
      size="sm"
      readOnly
      value={value}
      getValueLabel={(score) => t('stars', { value: format.number(score, 'score') })}
      aria-hidden={decorative || undefined}
      data-agent-hidden={decorative || undefined}
      className="flex-none"
    />
  )
}
