'use client'

import type { EveMessage } from 'eve/react'
import { useTranslations } from 'next-intl'
import { Fragment } from 'react'
import { z } from 'zod'
import { Thumbnail } from '@/components/shop/thumbnail'
import { buttonClass } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Link } from '@/i18n/navigation'

const shownProject = z.object({
  project: z.object({
    id: z.string(),
    name: z.string(),
    printMinutes: z.number(),
    price: z.string(),
    // Missing in a conversation begun before there were ratings.
    rating: z.object({ average: z.string(), reviews: z.number() }).nullish(),
  }),
})

type Leave = { onLeave: () => void }

/** One reply: its words, and the card of each project it shows. What it looked up on the way stays out of sight. */
export function Answer({ message, onLeave }: { message: EveMessage } & Leave) {
  const t = useTranslations('Assistant')
  return (
    <div className="flex flex-col gap-row">
      <span className="sr-only">{t('assistant')}</span>
      {message.parts.map((part, index) => {
        if (part.type === 'text') return <Words key={part.id ?? index} text={part.text} onLeave={onLeave} />
        if (part.type !== 'tool' || part.name !== 'show_project' || part.state !== 'completed') return null
        const parsed = shownProject.safeParse(part.output)
        return parsed.success ? <ProjectCard key={part.callId} {...parsed.data.project} onLeave={onLeave} /> : null
      })}
    </div>
  )
}

/** Plain paragraphs, with links to pages of the shop only: `[text](/path)`. Anything else stays the text it is. */
function Words({ text, onLeave }: { text: string } & Leave) {
  return text.split(/\n{2,}/).map((paragraph, index) => (
    <p key={index}>
      {paragraph.split(/(\[[^\]]+\]\(\/(?![/\\])[^)\s\\]*\))/).map((piece, place) => {
        const [, label, path] = /^\[([^\]]+)\]\((.+)\)$/.exec(piece) ?? []
        return label && path ? (
          <Link key={place} href={path} onClick={onLeave} className={buttonClass({ variant: 'link-ink' })}>
            {label}
          </Link>
        ) : (
          <Fragment key={place}>{piece}</Fragment>
        )
      })}
    </p>
  ))
}

function ProjectCard({ id, name, printMinutes, price, rating, onLeave }: z.infer<typeof shownProject>['project'] & Leave) {
  const t = useTranslations('Catalogue')
  const tReviews = useTranslations('Reviews')
  return (
    <Link href={`/projects/${id}`} onClick={onLeave} className="flex flex-wrap items-center border border-border text-foreground no-underline hover:underline">
      <Thumbnail productId={id} className="size-21" />
      {/* Widths in rem: with large text the words go under the picture, and the price under them, all whole. */}
      <span className="flex min-w-[min(10rem,100%)] flex-1 flex-wrap items-center gap-x-item px-item">
        <span className="flex min-w-[6rem] flex-1 flex-col">
          {name}
          <span className="caption-label text-muted-foreground">{t('printTime', { hours: Math.floor(printMinutes / 60), minutes: printMinutes % 60 })}</span>
          {rating && (
            <span className="flex items-center gap-1.5 text-sm tabular-nums">
              <Icon name="star" size={16} filled />
              {tReviews('card', { average: rating.average, count: rating.reviews })}
            </span>
          )}
        </span>
        <span className="tabular-nums">{price}</span>
      </span>
    </Link>
  )
}
