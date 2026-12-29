import { describe, expect, it } from 'vitest'
import en from '@/messages/en.json'
import it_ from '@/messages/it.json'

type Tree = { [key: string]: string | Tree }

const flatten = (tree: Tree, prefix = ''): Record<string, string> =>
  Object.entries(tree).reduce<Record<string, string>>(
    (all, [key, value]) => (typeof value === 'string' ? { ...all, [prefix + key]: value } : { ...all, ...flatten(value, `${prefix}${key}.`) }),
    {},
  )
// The names a message takes: `{count, plural, …}` and `{digest}` give `count` and `digest`.
const placeholders = (text: string) => [...new Set([...text.matchAll(/\{(\w+)[,}]/g)].map((match) => match[1]))].sort()

describe('messages', () => {
  const italian = flatten(it_)
  const english = flatten(en)

  it('has the same keys in both languages', () => {
    expect(Object.keys(english).sort()).toEqual(Object.keys(italian).sort())
  })

  it('takes the same values in both languages', () => {
    for (const [key, text] of Object.entries(italian)) expect(placeholders(english[key] ?? ''), key).toEqual(placeholders(text))
  })

  it('calls what the shop sells a design in English, on every page', () => {
    // Without the names of the values, which nobody reads: `{projects, plural, …}`.
    expect(Object.entries(english).filter(([, text]) => /project/i.test(text.replace(/\{\w+/g, '{')))).toEqual([])
  })
})
