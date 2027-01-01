'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { useAttempt } from '@/components/shop/action'
import { Stars } from '@/components/shop/stars'
import { forgetUnsent, keepLeaving, keepUnsent, leaveForm, press, takePress, useUnsent } from '@/components/shop/unsent-review'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { announce } from '@/lib/a11y/announcer'
import { useShopForm } from '@/lib/forms'
import { publishReview, removeReview } from '@/lib/server/reviews'

/** As many as `COMMENT_MAX`, which lives with the database. */
const LONGEST = 500

type Own = { stars: number; comment: string; date: string }
type Props = { productId: string; project: string; account: string; author: string; own?: Own }

// What was pressed goes away: the focus moves to what took its place, and in a form that is the vote.
const takeFocus = (element: HTMLElement | null) => element?.focus()
const focusIfPressed = (element: HTMLElement | null) => {
  if (element && takePress()) element.focus()
}
const focusVote = (element: HTMLElement | null) => element?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus()

/** For who is signed out: what the end of the session stopped, before the invitation to sign in. */
export function UnsentReview({ productId }: { productId: string }) {
  const t = useTranslations('Reviews')
  const unsent = useUnsent(productId)
  useLayoutEffect(keepLeaving, [])
  return (
    unsent && (
      <Alert ref={focusIfPressed} tabIndex={-1} variant="destructive" role="alert">
        <AlertTitle>{t(unsent.draft ? 'notPublished' : 'notDeleted')}</AlertTitle>
      </Alert>
    )
  )
}

/** One's own review: the form until there is one, then what it says and how to change it. */
export function OwnReview({ own, ...about }: Props) {
  const t = useTranslations('Reviews')
  const [editing, setEditing] = useState(false)
  const [touched, setTouched] = useState(false)
  const attempt = useAttempt()
  const { productId, project, account } = about
  const unsent = useUnsent(productId)
  const draft = unsent?.account === account ? unsent.draft : null
  // A deletion was only to be told: whoever has just signed in has nothing to go on with.
  const begin = useEffectEvent(() => {
    if (unsent && !draft) forgetUnsent(productId)
  })
  useEffect(() => begin(), [])
  const done = () => {
    setEditing(false)
    forgetUnsent(productId)
  }
  if (!own || editing || draft)
    return (
      <div ref={touched ? focusVote : undefined}>
        <ReviewForm key={draft ? 'draft' : 'new'} {...about} own={own} draft={draft} onDone={done} onSend={() => setTouched(true)} />
      </div>
    )
  return (
    <>
      <Stars value={own.stars} />
      {own.comment && <p className="whitespace-pre-line wrap-anywhere">{own.comment}</p>}
      <p className="text-muted-foreground">{t('publishedOn', { date: own.date })}</p>
      <div className="flex gap-row">
        <Button ref={touched ? takeFocus : undefined} variant="link-ink" className="min-h-11" onClick={() => {
            setTouched(true)
            setEditing(true)
          }}>
          {t('edit')}
        </Button>
        <AlertDialog>
          <AlertDialogTrigger variant="link-ink" className="min-h-11">
            {t('delete')}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
              <AlertDialogDescription>{t('deleteText')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
              <AlertDialogAction
                variant="outline"
                data-agent-confirm={t('agentDelete', { project })}
                onClick={() =>
                  attempt(async () => {
                    setTouched(true)
                    const result = await removeReview(productId)
                    if (result.ok) announce(t('deleted'))
                    else {
                      press()
                      keepUnsent({ productId, account, draft: null })
                    }
                  })
                }
              >
                {t('delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  )
}

type FormProps = Props & { draft: { stars: number | null; comment: string } | null; onDone: () => void; onSend: () => void }

function ReviewForm({ productId, project, account, author, own, draft, onDone, onSend }: FormProps) {
  const sent = useRef(false)
  const t = useTranslations('Reviews')
  const form = useShopForm<{ stars: number | null; comment: string }>({
    schema: z.object({
      stars: z.number(t('voteMissing')),
      comment: z
        .string()
        .trim()
        .max(LONGEST, { error: ({ input }) => t('commentLong', { length: String(input).length }) }),
    }),
    defaultValues: draft ?? { stars: own?.stars ?? null, comment: own?.comment ?? '' },
    submit: async ({ stars, comment }) => {
      onSend()
      sent.current = true
      // The schema has already asked for a vote. After a refusal the page is drawn again, and the panel says why.
      const result = await publishReview({ productId, stars: stars ?? 0, comment }).catch((error) => {
        sent.current = false
        throw error
      })
      if (result.ok) sent.current = false
      // Signed out, the panel that takes the form's place says it and keeps the words.
      if (!result.ok) return result.reason === 'signedOut' ? undefined : announce(t('notBoughtText'))
      announce(t(own ? 'saved' : 'published'))
      onDone()
    },
  })
  const leave = useEffectEvent(() => {
    if (!form.state.isDefaultValue || sent.current) leaveForm({ productId, account, draft: form.state.values }, sent.current)
  })
  useLayoutEffect(() => () => leave(), [])
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-row">
        <form.AppField name="stars">
          {(field) => <field.RatingField label={t('vote')} size="lg" getValueLabel={(value) => t('star', { value })} />}
        </form.AppField>
        <form.AppField name="comment">
          {(field) => <field.TextAreaField label={t('comment')} description={t('commentHint', { name: author })} className="min-h-28" />}
        </form.AppField>
        <div className="flex flex-wrap items-center gap-row">
          <form.SubmitButton data-agent-confirm={t('agentPublish', { project, name: author })}>{t(own ? 'save' : 'publish')}</form.SubmitButton>
          {own && (
            <Button variant="link-ink" className="min-h-11" onClick={onDone}>
              {t('cancel')}
            </Button>
          )}
        </div>
      </form.Form>
    </form.AppForm>
  )
}
