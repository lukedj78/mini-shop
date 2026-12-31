import type { Metadata } from 'next'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/shop/button-link'
import { PageTitle } from '@/components/shop/page-body'
import { Stars } from '@/components/shop/stars'
import { SummaryPanel } from '@/components/shop/totals'
import { getPathname } from '@/i18n/navigation'
import { appUrl } from '@/lib/env'
import { getReviewerOf, getReviews, getScores } from '@/lib/queries/reviews'
import { getUser } from '@/lib/queries/session'
import { getAlsoBought, getFavourites, getProducts, getSimilar } from '@/lib/queries/shop'
import { PREVIEW } from '@/lib/shop/preview'
import { AddButton } from '../../_components/add-button'
import { FavouriteButton } from '../../_components/favourite-button'
import { BackToCatalogue } from '../../_components/last-catalogue'
import { OtherProjects } from './_components/other-projects'
import { OwnReview, UnsentReview } from './_components/own-review'
import { ShareButton } from './_components/share-button'

type Props = PageProps<'/[locale]/projects/[id]'>

async function findProject(params: Props['params']) {
  const { id } = await params
  return (await getProducts()).find((product) => product.id === id) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, name, description, priceCents } = await findProject(params)
  const [format, locale] = await Promise.all([getFormatter(), getLocale()])
  const { language, region } = new Intl.Locale(locale).maximize()
  // What a shared link shows before it is opened.
  return {
    title: name,
    description,
    metadataBase: new URL(appUrl),
    openGraph: {
      type: 'website',
      siteName: 'Mini Shop',
      locale: `${language}_${region}`,
      url: getPathname({ href: `/projects/${id}`, locale }),
      title: `${name}, ${format.number(priceCents / 100, 'price')}`,
      description,
      images: [{ url: `/api/preview/${locale}/${id}`, alt: name, ...PREVIEW }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { id, name, description, printMinutes, priceCents } = await findProject(params)
  const [t, tCatalogue, tRelated, format, locale, favourites, reviews, scores, bought, similar] = await Promise.all([
    getTranslations('Reviews'),
    getTranslations('Catalogue'),
    getTranslations('Related'),
    getFormatter(),
    getLocale(),
    getFavourites(),
    getReviews(id),
    getScores(),
    getAlsoBought(id),
    getSimilar(id),
  ])
  const score = scores.get(id)
  const said = score && { average: format.number(score.average, 'score'), count: score.count }
  return (
    <>
      <div className="flex flex-col items-start gap-tight">
        <BackToCatalogue productId={id}>{t('back')}</BackToCatalogue>
        <div className="grid grid-cols-1 items-center gap-row self-stretch lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-section">
          <div data-surface="plate" className="relative grid h-75 place-items-center overflow-hidden md:h-120">
            <Image src={`/art/${id}.svg`} alt="" width={400} height={400} unoptimized className="h-56.25 w-auto max-w-7/8 object-contain md:h-90" />
            <FavouriteButton productId={id} name={name} marked={favourites.some((each) => each.id === id)} />
          </div>
          <div className="flex min-w-0 flex-col items-start gap-item">
            <p className="caption-label text-muted-foreground">
              {tCatalogue('printTime', { hours: Math.floor(printMinutes / 60), minutes: printMinutes % 60 })}
            </p>
            <PageTitle>{name}</PageTitle>
            <p className="max-w-[48ch]">{description}</p>
            {score && said && (
              <div className="flex flex-wrap items-center gap-x-snug gap-y-1">
                <Stars value={score.average} decorative />
                <ButtonLink href="#recensioni" variant="link-ink" className="min-h-11 tabular-nums" aria-label={t('cardNamed', { ...said, name })}>
                  {t('card', said)}
                </ButtonLink>
              </div>
            )}
            <div className="grid w-full border-t border-border">
              <AddButton productId={id} name={name} price={<p className="text-heading leading-heading tabular-nums">{format.number(priceCents / 100, 'price')}</p>} />
              <p className="mt-tight text-sm text-muted-foreground">{tCatalogue('perCopy')}</p>
              <AlreadyBought productId={id} />
              <ShareButton key={id} path={getPathname({ href: `/projects/${id}`, locale })} name={name} />
            </div>
          </div>
        </div>
      </div>
      <h2 id="recensioni" className="scroll-mt-row -mb-item text-heading-lg leading-heading-lg font-light md:-mb-row">{t('heading')}</h2>
      <div className="grid grid-cols-1 items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-section">
        {/* First, so a phone shows what the person can do before a long list. */}
        <div className="lg:order-last">
          <ReviewerPanel productId={id} name={name} />
        </div>
        {reviews.length > 0 ? (
          <ul aria-labelledby="recensioni" className="border-b border-border-muted">
            {reviews.map(({ stars, author, createdAt, comment }, index) => (
              <li key={index} className="flex flex-col gap-tight border-t border-border-muted py-row">
                <div className="flex flex-wrap items-center gap-x-item gap-y-1">
                  <Stars value={stars} />
                  <h3 className="min-w-0 wrap-anywhere">{author}</h3>
                  <p className="text-muted-foreground">{format.dateTime(createdAt, 'day')}</p>
                </div>
                {comment && <p className="max-w-[62ch] whitespace-pre-line wrap-anywhere">{comment}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-y border-border-muted py-row text-muted-foreground">{t('none')}</p>
        )}
      </div>
      <OtherProjects heading={tRelated('alsoBought')} products={bought} />
      <OtherProjects heading={tRelated('similar')} products={similar} />
    </>
  )
}

/** Under the button, for who has bought it: the files are in their order, but another copy can still be bought. */
async function AlreadyBought({ productId }: { productId: string }) {
  const [t, user] = await Promise.all([getTranslations('Catalogue'), getUser()])
  const { order } = user ? await getReviewerOf(user.id, productId) : {}
  if (order === undefined) return null
  return (
    <div className="flex flex-wrap items-center gap-x-snug">
      <p>{t('bought')}</p>
      <ButtonLink href={`/orders/${order}`} variant="link-ink" className="min-h-11 tabular-nums">
        {t('boughtOrder', { number: String(order) })}
      </ButtonLink>
    </div>
  )
}

/** The panel beside the reviews: one's own, or why there can't be one. */
async function ReviewerPanel({ productId, name }: { productId: string; name: string }) {
  const [t, format, user] = await Promise.all([getTranslations('Reviews'), getFormatter(), getUser()])
  if (!user)
    return (
      <SummaryPanel title={t('buyersTitle')}>
        <UnsentReview productId={productId} />
        <p>{t('buyersText')}</p>
        <ButtonLink href={{ pathname: '/login', query: { next: `/projects/${productId}#recensioni` } }} className="self-start">
          {t('enter')}
        </ButtonLink>
      </SummaryPanel>
    )
  const { order, own } = await getReviewerOf(user.id, productId)
  if (order === undefined)
    return (
      <SummaryPanel title={t('notBoughtTitle')}>
        <p>{t('notBoughtText')}</p>
      </SummaryPanel>
    )
  return (
    <SummaryPanel title={t('yours')}>
      <OwnReview
        // Another person on this browser starts from their own.
        key={user.id}
        productId={productId}
        project={name}
        account={user.id}
        author={user.name}
        own={own && { stars: own.stars, comment: own.comment ?? '', date: format.dateTime(own.createdAt, 'day') }}
      />
    </SummaryPanel>
  )
}
