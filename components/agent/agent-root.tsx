'use client'

// What an app needs to be used by an agent, in one line near its root: the bridge over every component on the page
// (and, through it, WebMCP: a browser's own agent reads and uses the app), and the question to the person before a step
// marked data-agent-confirm. Every template's layout mounts it.
import { useSyncExternalStore } from 'react'
import './bridge'
import { AgentConfirmHost } from './confirm'
import { confirmLabels, type ConfirmLabels } from './confirm-store'

const unchanging = () => () => {}

/** `labels` says the question in the app's own words; without them it speaks the page's <html lang>, Italian or English. */
function AgentRoot({ labels }: { labels?: ConfirmLabels }) {
  const lang = useSyncExternalStore(
    unchanging,
    () => document.documentElement.lang,
    () => '',
  )
  return <AgentConfirmHost labels={labels ?? (lang.toLowerCase().startsWith('it') ? confirmLabels.it : confirmLabels.en)} />
}

export { AgentRoot }
