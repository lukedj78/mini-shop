'use client'

import { idle } from 'eve/events'
import { useEveAgent } from 'eve/react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { noticeUpdate, reload, whichPage } from '@/components/shop/action'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { useShopForm } from '@/lib/forms'
import { ensureVisitor } from '@/lib/server/assistant'
import { Answer } from './answer'

/** How long an answer may stay silent before the assistant says that it is not coming. */
const PATIENCE_MS = 20_000

/** The way in, in the header, and the conversation. It lives as long as the header does, so changing page keeps it. */
export function Assistant() {
  const t = useTranslations('Assistant')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const tError = useTranslations('Error')
  const [outdated, setOutdated] = useState(false)
  const agent = useEveAgent({
    prepareSend: async (turn) => {
      const from = whichPage()
      await ensureVisitor().catch((error) => {
        setOutdated(noticeUpdate(error, from))
        throw error
      })
      return { ...turn, clientContext: { locale } }
    },
    // Nobody else writes in this conversation, so between answers there is nothing to listen to.
    followWhile: (view) => !idle(view),
  })
  const { messages, status } = agent
  const busy = status === 'busy'
  // How much had happened when it went silent: any news makes this out of date, and so does asking again.
  const [asked, setAsked] = useState(0)
  const news = `${asked}/${messages.length}/${agent.events.length}`
  const [silentAt, setSilentAt] = useState('')
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setSilentAt(news), PATIENCE_MS)
    return () => clearTimeout(timer)
  }, [busy, news])
  const stuck = busy && silentAt === news
  const error = Boolean(agent.error) || stuck
  const waiting = busy && !error

  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // With nothing said yet there is no end to go to: the panel opens at its first line.
    if (messages.length > 0) void end.current?.scrollIntoView({ block: 'end' })
  }, [messages, waiting, error, open])

  const lastQuestion = messages.findLast(({ role }) => role === 'user')
  const ask = (question: string) => {
    // A conversation that hangs takes no more questions: this one goes to a new one.
    if (stuck) agent.newSession()
    setAsked((times) => times + 1)
    void agent.send(question).catch(() => {})
  }
  const retry = () => {
    const text = lastQuestion?.parts.map((part) => (part.type === 'text' ? part.text : '')).join('')
    if (text) ask(text)
  }
  // A question that never left stays in the list only as long as its error does: asked again, it is a new one.
  const shown = messages.filter((message) => message.metadata?.status !== 'failed' || (error && message === lastQuestion))

  return (
    <Drawer open={open} onOpenChange={setOpen} side="right">
      <DrawerTrigger variant="bare" className="min-h-11">
        <span className="caption-label text-foreground hover:underline">{t('open')}</span>
      </DrawerTrigger>
      {/* The theme again: the header it opens from is dark on the home page, and this is always paper. */}
      <DrawerContent
        data-theme="mini-shop"
        padding="none"
        className="data-[side=right]:w-full md:data-[side=right]:w-120"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-item border-b border-border px-item py-tight md:px-panel md:py-snug">
          <DrawerTitle>
            <span className="text-heading leading-heading">{t('title')}</span>
          </DrawerTitle>
          <DrawerClose render={<Button variant="link-ink" className="min-h-11" />}>{t('close')}</DrawerClose>
        </div>
        {/* Relative: the text for screen readers is placed from here, and would otherwise make the whole panel scroll. */}
        <div className="relative flex min-h-0 flex-1 flex-col gap-row overflow-y-auto px-item py-row md:p-panel" aria-live="polite">
          {/* On a screen of few lines the notice goes up here, and leaves its place to the conversation. */}
          <p className="hidden text-sm text-muted-foreground short:block">{t('notice')}</p>
          {shown.length === 0 && <p className="text-muted-foreground">{t('empty')}</p>}
          {shown.map((message) =>
            message.role === 'user' ? (
              <Bubble key={message.id} variant="secondary" align="end" className="max-w-11/12">
                <BubbleContent>
                  <span className="sr-only">{t('you')} </span>
                  {message.parts.map((part) => (part.type === 'text' ? part.text : null))}
                </BubbleContent>
              </Bubble>
            ) : (
              <Answer key={message.id} message={message} onLeave={() => setOpen(false)} />
            ),
          )}
          {waiting && messages.at(-1)?.role === 'user' && <p className="text-muted-foreground">{t('thinking')}</p>}
          {error && (
            <Alert variant="destructive" appearance="outline-tone" inset role="alert">
              <AlertTitle>{outdated ? tError('updated') : t('failed')}</AlertTitle>
              {!outdated && (
                <AlertDescription>
                  <span className="text-foreground">{t('failedText')}</span>
                </AlertDescription>
              )}
              <AlertAction placement="below">
                <Button variant="link-ink" className="min-h-11" onClick={outdated ? reload : retry}>
                  {outdated ? tError('reload') : t('retry')}
                </Button>
              </AlertAction>
            </Alert>
          )}
          <div ref={end} />
        </div>
        <div className="border-t border-border px-item py-item md:px-panel md:pt-row md:pb-panel">
          <QuestionForm onAsk={ask} />
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function QuestionForm({ onAsk }: { onAsk: (question: string) => void }) {
  const t = useTranslations('Assistant')
  const form = useShopForm({
    schema: z.object({ question: z.string().trim().min(1, t('questionMissing')).max(500, t('questionLong')) }),
    defaultValues: { question: '' },
    submit: async ({ question }) => onAsk(question.trim()),
    resetAfterSubmit: true,
  })
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-snug">
        <form.AppField name="question">
          {(field) => (
            <field.TextField
              label={t('question')}
              autoComplete="off"
              grow
              action={<form.SubmitButton>{t('send')}</form.SubmitButton>}
            />
          )}
        </form.AppField>
        <p className="text-sm text-muted-foreground short:hidden">{t('notice')}</p>
      </form.Form>
    </form.AppForm>
  )
}
