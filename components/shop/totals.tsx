import { useFormatter, useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'
import type { Totals as TotalsType } from '@/lib/shop/totals'

export function TotalsList({ subtotalCents, discountPercent, discountCents, totalCents }: TotalsType) {
  const t = useTranslations('Totals')
  const format = useFormatter()
  const price = (cents: number) => format.number(cents / 100, 'price')
  return (
    <dl className="flex flex-col gap-item">
      <Row label={t('subtotal')} value={price(subtotalCents)} />
      {discountPercent > 0 && <Row label={t('discount', { percent: discountPercent })} value={price(-discountCents)} />}
      <Row label={t('total')} value={price(totalCents)} className="border-t border-border pt-item text-heading leading-heading" />
    </dl>
  )
}

export function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-x-item', className)}>
      <dt className="grow basis-0">{label}</dt>
      <dd className="ml-auto whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  )
}

/** The veiled panel beside a list, with a heading that names it. */
export function SummaryPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-row bg-veil p-row md:p-panel">
      <h2 className="text-heading leading-heading">{title}</h2>
      {children}
    </section>
  )
}
