import { getTranslations } from 'next-intl/server'
import { getProducts } from '@/lib/queries/shop'
import { ProjectGrid } from './project-grid'
import { SearchForm } from './search-form'

export async function Catalogue() {
  const [t, products] = await Promise.all([getTranslations('Catalogue'), getProducts()])
  return (
    <>
      <div id="progetti" className="flex scroll-mt-row flex-col justify-between gap-tight md:flex-row md:items-baseline">
        <h2 className="text-heading-lg leading-heading-lg font-light">{t('title', { count: products.length })}</h2>
        <p className="text-muted-foreground">{t('perCopy')}</p>
      </div>
      <SearchForm />
      <ProjectGrid products={products} />
    </>
  )
}
