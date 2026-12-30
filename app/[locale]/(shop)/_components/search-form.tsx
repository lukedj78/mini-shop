import { useLocale, useTranslations } from 'next-intl'
import Form from 'next/form'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { getPathname } from '@/i18n/navigation'
import type { Sort } from '@/lib/shop/catalogue'

/** `searched`: the name being looked for, so the field keeps it. `sort`: a new search keeps the order. */
export function SearchForm({ searched = '', sort }: { searched?: string; sort: Sort }) {
  const t = useTranslations('Search')
  const locale = useLocale()
  return (
    <Form action={getPathname({ href: '/', locale })} role="search" className="flex w-full max-w-140 items-end gap-snug md:gap-item">
      <Field className="flex-1">
        <FieldLabel>{t('label')}</FieldLabel>
        <Input key={searched} name="q" type="search" enterKeyHint="search" autoComplete="off" maxLength={80} defaultValue={searched} />
      </Field>
      {sort !== 'shop' && <input type="hidden" name="sort" value={sort} />}
      <Button type="submit" variant="outline">
        {t('submit')}
      </Button>
    </Form>
  )
}
