import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { ButtonLink } from '@/components/shop/button-link'

export function Hero() {
  const t = useTranslations('Hero')
  return (
    <section data-surface="plate" className="px-item pt-panel pb-part md:p-section">
      <div className="mx-auto grid max-w-300 items-center gap-panel lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-section">
        <div className="flex flex-col items-start gap-panel">
          <h1 className="text-display leading-display font-light tracking-display text-balance">{t('title')}</h1>
          <p className="max-w-[40ch] text-subheading leading-subheading text-muted-foreground">{t('text')}</p>
          <ButtonLink href="#progetti" className="max-w-full whitespace-normal">{t('action')}</ButtonLink>
        </div>
        <Image
          src="/art/hero.svg"
          alt={t('artAlt')}
          width={416}
          height={420}
          priority
          unoptimized
          className="h-75 w-auto justify-self-center lg:h-130"
        />
      </div>
    </section>
  )
}
