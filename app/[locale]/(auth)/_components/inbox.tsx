import { getTranslations } from 'next-intl/server'
import { PlatePanel } from '@/components/shop/form-page'
import { readInbox } from '@/lib/auth/inbox'

/** The messages a real shop would send by email. Hidden from a browser's agent, which must never read a sign-in code. */
export async function Inbox() {
  const [t, message] = await Promise.all([getTranslations('Access'), readInbox()])
  return (
    <PlatePanel title={t('inboxTitle')} text={t('inboxText')}>
      <div data-agent-hidden="" className="border-t border-border-muted pt-item">
        {message ? (
          <div className="flex flex-col gap-tight">
            <p className="text-muted-foreground">{t('inboxTo', { email: message.email })}</p>
            <p>{t('inboxCode')}</p>
            <p data-testid="inbox-code" className="text-heading-lg leading-heading-lg tabular-nums tracking-label">
              {message.code.slice(0, 3)} {message.code.slice(3)}
            </p>
            <p className="text-muted-foreground">{t('inboxValid')}</p>
          </div>
        ) : (
          <p>{t('inboxEmpty')}</p>
        )}
      </div>
    </PlatePanel>
  )
}
