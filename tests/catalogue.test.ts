import { describe, expect, it } from 'vitest'
import { openDatabase } from '@/lib/db/open'
import { findByName, listProducts } from '@/lib/shop/catalogue'

const names = (locale: 'it' | 'en', text: string) => findByName(listProducts(openDatabase(':memory:'), locale), text).map(({ name }) => name)

describe('searching the catalogue by name', () => {
  it('finds part of a name, capitals or not', () => {
    expect(names('it', 'tor')).toEqual(['Torre degli scacchi'])
    expect(names('it', ' TORRE ')).toEqual(['Torre degli scacchi'])
  })

  it('looks at names only, in the language of the page', () => {
    expect(names('it', 'sabbia')).toEqual([])
    expect(names('en', 'torre')).toEqual([])
  })

  it('finds nothing for a name nobody has, and takes the text as it is', () => {
    expect(names('it', 'drago')).toEqual([])
    expect(names('it', '.*')).toEqual([])
  })
})
