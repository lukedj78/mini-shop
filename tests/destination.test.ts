import { describe, expect, it } from 'vitest'
import { safeDestination } from '@/lib/auth/destination'

describe('where to go after signing in', () => {
  it.each(['/', '/cart', '/checkout', '/orders', '/orders?page=3', '/orders?page=60', '/orders?page=03', '/orders/files', '/orders/1001', '/orders/1001/receipt', '/projects/trottola#recensioni'])('goes back to %s', (page) => {
    expect(safeDestination(page)).toBe(page)
  })

  it('takes the old address of the reviews to them', () => {
    expect(safeDestination('/projects/trottola/reviews')).toBe('/projects/trottola#recensioni')
  })

  it.each([
    'https://example.org',
    '//example.org',
    '/orders/1001/receipt/https://example.org',
    '/orders/1001/receipt?next=https://example.org',
    '/orders/receipt',
    '/orders/files/trottola',
    '/orders/files?next=https://example.org',
    '/projects/trottola',
    '/projects/..#recensioni',
    '/projects/../reviews',
    '/projects/trottola/reviews#recensioni',
    '/projects/trottola/reviews/https://example.org',
    '/projects/trottola/reviews?next=https://example.org',
    '/projects/trottola#recensioni/https://example.org',
    '/projects/trottola?next=https://example.org#recensioni',
    '/cart#recensioni',
    '/orders/abc/receipt',
    '/orders/1001/files/trottola',
    // What names no page of the list, and anything beside the page.
    '/orders?page=',
    '/orders?page=0',
    '/orders?page=-1',
    '/orders?page=1.5',
    '/orders?page=due',
    '/orders?page=3 ',
    '/orders?page=3\n',
    '/orders?page=٣',
    '/orders?',
    '/orders?next=3',
    '/orders?Page=3',
    '/orders?page=2&page=3',
    '/orders?page=3&next=https://example.org',
    '/orders?next=https://example.org&page=3',
    '/orders?page=3#https://example.org',
    '/orders?page=3/https://example.org',
    '/orders?page=https://example.org',
    '/orders?page=3?page=4',
    '/orders?page=%33',
    '/orders?page%3D3',
    '/orders%3Fpage=3',
    '%2Forders%3Fpage%3D3',
    '/orders/?page=3',
    '//orders?page=3',
    '/\\orders?page=3',
    'https://example.org/orders?page=3',
    // The number belongs to the list alone.
    '/?page=3',
    '/cart?page=3',
    '/checkout?page=3',
    '/orders/1001?page=3',
    '/orders/1001/receipt?page=3',
  ])('goes to the catalogue instead of %s', (address) => {
    expect(safeDestination(address)).toBe('/')
  })

  it('goes to the catalogue when nothing, or more than one address, is asked for', () => {
    expect(safeDestination(undefined)).toBe('/')
    expect(safeDestination(['/cart', '/orders'])).toBe('/')
    expect(safeDestination(['/orders?page=2', '/orders?page=3'])).toBe('/')
  })
})
