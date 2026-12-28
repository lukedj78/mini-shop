import Image from 'next/image'
import { ButtonLink } from '@/components/shop/button-link'
import { PageTitle } from '@/components/shop/page-body'

/** A page with nothing to show: a dark plate with only the first layer printed. */
export function EmptyPlate({ title, text, action, href = '/' }: { title: string; text: string; action: string; href?: string }) {
  return (
    <section data-surface="plate" className="flex flex-col justify-between gap-part px-row py-part md:flex-row md:items-center md:px-section md:py-page">
      <div className="flex flex-col items-start gap-row">
        <PageTitle>{title}</PageTitle>
        <p className="max-w-[38ch] text-subheading leading-subheading text-muted-foreground">{text}</p>
        <ButtonLink href={href}>{action}</ButtonLink>
      </div>
      <Image src="/art/first-layer.svg" alt="" width={256} height={118} unoptimized className="h-11 w-auto self-center md:me-section md:h-15" />
    </section>
  )
}
