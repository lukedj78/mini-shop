import type { Metadata } from 'next'
import { getFormatter, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/shop/button-link'
import { PageBody, PageTitle } from '@/components/shop/page-body'
import { Stars } from '@/components/shop/stars'
import { Thumbnail } from '@/components/shop/thumbnail'
import { SummaryPanel } from '@/components/shop/totals'
import { getReviewerOf, getReviews, getScores } from '@/lib/queries/reviews'
import { getUser } from '@/lib/queries/session'
import { getProducts } from '@/lib/queries/shop'
import { OwnReview } from './_components/own-review'

type Props = PageProps<'/[locale]/projects/[id]/reviews'>

async function findProject(params: Props['params']) {
  const { id } = await params
  return (await getProducts()).find((product) => product.id === id) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await findProject(params)
  return { title: (await getTranslations('Reviews'))('title', { name }) }
}

export default async function ReviewsPage({ params }: Props) {
  const { id, name } = await findProject(params)
  const [t, format, reviews, scores] = await Promise.all([getTranslations('Reviews'), getFormatter(), getReviews(id), getScores()])
  const score = scores.get(id)
  return (
    <PageBody>
      <div className="flex flex-col items-start gap-tight">
        <ButtonLink href={`/#${id}`} variant="link-ink" className="min-h-11">
          {t('back')}
        </ButtonLink>
        <div className="flex flex-wrap items-center gap-item self-stretch md:gap-panel">
          <Thumbnail productId={id} className="size-24 md:size-37" />
          <div className="flex min-w-0 grow basis-[min-content] flex-col gap-tight">
            <PageTitle>{name}</PageTitle>
            {score && (
              <div className="flex flex-wrap items-center gap-x-snug gap-y-1">
                <Stars value={score.average} decorative />
                <p>{t('average', { average: format.number(score.average, 'score'), count: score.count })}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-section">
        {/* First, so a phone shows what the person can do before a long list. */}
        <div className="lg:order-last">
          <ReviewerPanel productId={id} name={name} />
        </div>
        {reviews.length > 0 ? (
          <ul className="border-b border-border-muted">
            {reviews.map(({ stars, author, createdAt, comment }, index) => (
              <li key={index} className="flex flex-col gap-tight border-t border-border-muted py-row">
                <div className="flex flex-wrap items-center gap-x-item gap-y-1">
                  <Stars value={stars} />
                  <h2 className="min-w-0 wrap-anywhere">{author}</h2>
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
    </PageBody>
  )
}

/** The panel beside the reviews: one's own, or why there can't be one. */
async function ReviewerPanel({ productId, name }: { productId: string; name: string }) {
  const [t, format, user] = await Promise.all([getTranslations('Reviews'), getFormatter(), getUser()])
  if (!user)
    return (
      <SummaryPanel title={t('buyersTitle')}>
        <p>{t('buyersText')}</p>
        <ButtonLink href={{ pathname: '/login', query: { next: `/projects/${productId}/reviews` } }} className="self-start">
          {t('enter')}
        </ButtonLink>
      </SummaryPanel>
    )
  const { bought, own } = await getReviewerOf(user.id, productId)
  if (!bought)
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
        author={user.name}
        own={own && { stars: own.stars, comment: own.comment ?? '', date: format.dateTime(own.createdAt, 'day') }}
      />
    </SummaryPanel>
  )
}
