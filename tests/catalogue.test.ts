import { describe, expect, it } from 'vitest'
import { openDatabase } from '@/lib/db/open'
import { findByName, listProducts } from '@/lib/shop/catalogue'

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
