import { describe, expect, it } from 'vitest'
import { safeDestination } from '@/lib/auth/destination'

describe('where to go after signing in', () => {
  it.each(['/', '/cart', '/checkout', '/orders', '/orders/1001', '/orders/1001/receipt'])('goes back to %s', (page) => {
    expect(safeDestination(page)).toBe(page)
  })

  it.each([
    'https://example.org',
    '//example.org',
    '/orders/1001/receipt/https://example.org',
    '/orders/1001/receipt?next=https://example.org',
    '/orders/receipt',
    '/orders/abc/receipt',
    '/orders/1001/files/trottola',
  ])('goes to the catalogue instead of %s', (address) => {
    expect(safeDestination(address)).toBe('/')
  })

  it('goes to the catalogue when nothing, or more than one address, is asked for', () => {
    expect(safeDestination(undefined)).toBe('/')
    expect(safeDestination(['/cart', '/orders'])).toBe('/')
  })
})
