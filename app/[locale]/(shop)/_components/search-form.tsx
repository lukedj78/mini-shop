import { useLocale, useTranslations } from 'next-intl'
import Form from 'next/form'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { getPathname } from '@/i18n/navigation'
import { viewHref, type View } from '@/lib/shop/catalogue'

/** The field keeps the name being looked for, and a new search keeps the order and the print time. */
export function SearchForm({ view }: { view: View }) {
  const t = useTranslations('Search')
  const locale = useLocale()
  const { searched = '' } = view
  return (
    <Form action={getPathname({ href: '/', locale })} role="search" className="flex w-full max-w-140 items-end gap-snug md:gap-item">
      <Field className="flex-1">
        <FieldLabel>{t('label')}</FieldLabel>
        <Input key={searched} name="q" type="search" enterKeyHint="search" autoComplete="off" maxLength={80} defaultValue={searched} />
      </Field>
      {Object.entries(viewHref({ ...view, searched: '' }).query).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button type="submit" variant="outline">
        {t('submit')}
      </Button>
    </Form>
  )
}
