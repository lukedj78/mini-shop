'use client'

import { useSyncExternalStore } from 'react'

/** What the end of the session stopped: a review with its words, or its deletion, which has none. */
type Unsent = { productId: string; account: string; draft: { stars: number | null; comment: string } | null }

// One for each project, in this tab and nowhere else: closing it takes the words away.
type Kept = Record<string, Unsent>
const KEY = 'unsent-reviews'
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// A browser can refuse to store anything: the review is then as lost as it was, and the page goes on.
const read = () => {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

const parse = (text: string | null) => (text ? (JSON.parse(text) as Kept) : {})

function write(kept: Kept) {
  try {
    if (Object.keys(kept).length) sessionStorage.setItem(KEY, JSON.stringify(kept))
    else sessionStorage.removeItem(KEY)
  } catch {
    // As above.
  }
  for (const listener of listeners) listener()
}

export const keepUnsent = (unsent: Unsent) => write({ ...parse(read()), [unsent.productId]: unsent })

/** Gives back how to undo it. */
export function forgetAllUnsent() {
  const kept = parse(read())
  write({})
  return () => write(kept)
}

/** This project's is settled, sent or given up: the words about the others stay. */
export function forgetUnsent(productId: string) {
  const kept = parse(read())
  delete kept[productId]
  write(kept)
}

/** Someone else has signed in: these words are not for them, whatever page they are on. */
export function forgetOthers(account: string) {
  if (Object.values(parse(read())).some((unsent) => unsent.account !== account)) forgetAllUnsent()
}

/** What is still to be sent about this project. Null on the server, which can't know. */
export function useUnsent(productId: string): Unsent | null {
  const text = useSyncExternalStore(subscribe, read, () => null)
  return parse(text)[productId] ?? null
}

// The session can end in another tab too, and then the page is drawn again without anybody pressing "Publish". So a form
// that goes away leaves its words here for an instant: only the panel for who is signed out, arriving in its place, keeps them.
let leaving: Unsent | null = null

// What was pressed goes away with the panel: whoever pressed it finds the focus on the message. Not who only opens the page again.
let pressed = false
export const press = () => {
  pressed = true
}
export function takePress() {
  const was = pressed
  pressed = false
  return was
}

/** `sent`: it goes away because it was being sent. */
export function leaveForm(unsent: Unsent, sent: boolean) {
  leaving = unsent
  pressed = sent
  setTimeout(() => {
    if (leaving === unsent) leaving = null
    if (sent) pressed = false
  })
}

export function keepLeaving() {
  if (leaving) keepUnsent(leaving)
  leaving = null
}
