import { describe, expect, it } from 'vitest'
import { favouritesAmong, goneAmong, readIds, withMark } from '@/lib/shop/favourites'

describe('favourites', () => {
  it('reads the cookie, whatever is in it', () => {
    expect(readIds(undefined)).toEqual([])
    expect(readIds('')).toEqual([])
    expect(readIds('razzo,,vaso,razzo')).toEqual(['razzo', 'vaso'])
  })

  it('puts the latest first and takes one away', () => {
    expect(withMark(['razzo'], 'vaso', true)).toEqual(['vaso', 'razzo'])
    expect(withMark(['vaso', 'razzo'], 'razzo', false)).toEqual(['vaso'])
  })

  it('gives the same list when the same thing is asked twice', () => {
    expect(withMark(['vaso'], 'vaso', true)).toEqual(['vaso'])
    expect(withMark(['vaso'], 'razzo', false)).toEqual(['vaso'])
  })

  it('leaves out what is no longer for sale', () => {
    expect(favouritesAmong([{ id: 'razzo' }, { id: 'vaso' }], ['vaso', 'gone', 'razzo'])).toEqual([{ id: 'vaso' }, { id: 'razzo' }])
  })

  it('tells what left the sale while the page was open from what is no longer marked', () => {
    expect(goneAmong([{ id: 'vaso' }, { id: 'razzo' }, { id: 'torre' }], ['vaso', 'razzo', 'old'], [{ id: 'razzo' }, { id: 'torre' }])).toEqual([{ id: 'vaso' }])
  })
})
