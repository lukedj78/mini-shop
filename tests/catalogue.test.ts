import { describe, expect, it } from 'vitest'
import { openDatabase } from '@/lib/db/open'
import { findByName, findByTime, listProducts, readSort, readTime, sortProducts, viewHref, type Sort, type Time } from '@/lib/shop/catalogue'
import type { Score } from '@/lib/shop/reviews'

const names = (locale: 'it' | 'en', text: string) => findByName(listProducts(openDatabase(':memory:'), locale), text).map(({ name }) => name)

describe('searching the catalogue by name', () => {
  it('finds part of a name, capitals or not', () => {
    expect(names('it', 'tor')).toEqual(['Torre degli scacchi'])
    expect(names('it', ' TORRE ')).toEqual(['Torre degli scacchi'])
  })

  it('finds a name typed or pasted with more than one space between its words', () => {
    expect(names('it', 'Vaso  a spirale')).toEqual(['Vaso a spirale'])
    expect(names('it', 'torre \t degli\u00a0 scacchi')).toEqual(['Torre degli scacchi'])
    expect(names('en', 'spiral   vase')).toEqual(['Spiral vase'])
  })

  it('looks at names only', () => {
    expect(names('it', 'sabbia')).toEqual([])
    expect(names('en', 'sand')).toEqual([])
  })

  it('finds the same projects when the language of the page changes', () => {
    expect(names('it', 'vaso')).toEqual(['Vaso a spirale'])
    expect(names('en', 'vaso')).toEqual(['Spiral vase'])
    expect(names('en', 'rook')).toEqual(['Chess rook'])
    expect(names('it', 'rook')).toEqual(['Torre degli scacchi'])
  })

  it('finds nothing for a name nobody has, and takes the text as it is', () => {
    expect(names('it', 'drago')).toEqual([])
    expect(names('it', '.*')).toEqual([])
  })
})

describe('sorting the catalogue', () => {
  const all = listProducts(openDatabase(':memory:'), 'it')
  const shop = all.map(({ id }) => id)
  const sorted = (sort: Sort, scores: Record<string, Score> = {}, projects = all) => sortProducts(projects, sort, new Map(Object.entries(scores))).map(({ id }) => id)

  it('starts from the shop’s own order, and leaves the list it was given alone', () => {
    expect(sorted('shop')).toEqual(shop)
    sorted('price-low')
    expect(all.map(({ id }) => id)).toEqual(shop)
  })

  it('sorts by price both ways', () => {
    const cheapest = ['trottola', 'manopola-zigrinata', 'torre-degli-scacchi', 'ingranaggio-a-sedici-denti', 'razzo-da-scrivania', 'portapenne-esagonale', 'vaso-a-spirale', 'paralume-a-coste']
    expect(sorted('price-low')).toEqual(cheapest)
    expect(sorted('price-high')).toEqual(cheapest.toReversed())
  })

  it('keeps the shop’s order between equal prices, both ways', () => {
    const same = all.map((product) => ({ ...product, priceCents: 100 }))
    expect(sorted('price-low', {}, same)).toEqual(shop)
    expect(sorted('price-high', {}, same)).toEqual(shop)
  })

  it('sorts by vote, then by how many reviews, then as the shop does; no reviews comes last', () => {
    expect(
      sorted('rating', {
        trottola: { average: 4.5, count: 2 },
        'torre-degli-scacchi': { average: 4.5, count: 4 },
        'razzo-da-scrivania': { average: 5, count: 1 },
        'paralume-a-coste': { average: 1, count: 9 },
        'manopola-zigrinata': { average: 4.5, count: 2 },
      }),
    ).toEqual(['razzo-da-scrivania', 'torre-degli-scacchi', 'manopola-zigrinata', 'trottola', 'paralume-a-coste', 'vaso-a-spirale', 'ingranaggio-a-sedici-denti', 'portapenne-esagonale'])
  })

  it('compares the vote as the card writes it: 4.67 and 4.74 both read 4.7', () => {
    const scores = { trottola: { average: 14 / 3, count: 6 }, 'vaso-a-spirale': { average: 4.74, count: 3 } }
    expect(sorted('rating', scores).slice(0, 2)).toEqual(['trottola', 'vaso-a-spirale'])
  })

  it('reads the order from the address, and takes one that doesn’t exist as the shop’s own', () => {
    expect(readSort('rating')).toBe('rating')
    for (const asked of [undefined, '', 'RATING', 'toString', ['rating', 'price-low']]) expect(readSort(asked)).toBe('shop')
  })
})

describe('filtering the catalogue by print time', () => {
  const all = listProducts(openDatabase(':memory:'), 'it')
  const within = (time: Time, projects = all) => findByTime(projects, time).map(({ id }) => id)

  it('keeps the projects printed in that time, in the order they came', () => {
    expect(within('all')).toEqual(all.map(({ id }) => id))
    expect(within('1h')).toEqual(['manopola-zigrinata', 'trottola'])
    expect(within('3h')).toEqual(['ingranaggio-a-sedici-denti', 'manopola-zigrinata', 'portapenne-esagonale', 'torre-degli-scacchi', 'trottola'])
    expect(within('over-3h')).toEqual(['vaso-a-spirale', 'paralume-a-coste', 'razzo-da-scrivania'])
  })

  it('counts a limit in the shorter time', () => {
    const lasting = [60, 61, 180, 181].map((printMinutes) => ({ ...all[0]!, id: String(printMinutes), printMinutes }))
    expect(within('1h', lasting)).toEqual(['60'])
    expect(within('3h', lasting)).toEqual(['60', '61', '180'])
    expect(within('over-3h', lasting)).toEqual(['181'])
  })

  it('reads the time from the address, and takes one that doesn’t exist as every project', () => {
    expect(readTime('3h')).toBe('3h')
    for (const asked of [undefined, '', '2h', 'toString', ['1h', '3h']]) expect(readTime(asked)).toBe('all')
  })

  it('writes in the address only what differs from the shop’s own view', () => {
    expect(viewHref({ sort: 'shop', time: 'all', searched: '' }).query).toEqual({})
    expect(viewHref({ sort: 'price-low', time: '1h', searched: 'tor' }).query).toEqual({ q: 'tor', sort: 'price-low', time: '1h' })
  })
})
