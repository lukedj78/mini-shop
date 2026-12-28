import { describe, expect, it } from 'vitest'
import { totalsOf } from '@/lib/shop/totals'

const line = (unitPriceCents: number, copies = 1) => ({ unitPriceCents, copies })

describe('totalsOf', () => {
  it('adds up price × copies', () => {
    expect(totalsOf([line(135, 3), line(245), line(65, 7)])).toEqual({ subtotalCents: 1105, discountPercent: 0, discountCents: 0, totalCents: 1105 })
  })

  it('rounds the discount once, on the subtotal', () => {
    // 15% of 11,05 is 1,6575.
    expect(totalsOf([line(135, 3), line(245), line(65, 7)], 15)).toMatchObject({ discountCents: 166, totalCents: 939 })
    // 15% of three lines of 0,35 is 0,1575, so 0,16. Line by line it would be 0,05 × 3 = 0,15.
    expect(totalsOf([line(35), line(35), line(35)], 15)).toMatchObject({ discountCents: 16, totalCents: 89 })
  })

  it('rounds half a cent up', () => {
    // 15% of 3,90 is 0,585.
    expect(totalsOf([line(390)], 15)).toMatchObject({ discountCents: 59, totalCents: 331 })
    // 15% of 1,30 is 0,195.
    expect(totalsOf([line(65, 2)], 15)).toMatchObject({ discountCents: 20, totalCents: 110 })
    // 15% of 4,30 is 0,645.
    expect(totalsOf([line(215, 2)], 15)).toMatchObject({ discountCents: 65, totalCents: 365 })
    // 15% of 1,50, 1,90 and 3,30 is 0,225, 0,285 and 0,495.
    expect([150, 190, 330].map((cents) => totalsOf([line(cents)], 15).discountCents)).toEqual([23, 29, 50])
  })

  it('holds for any cart', () => {
    const prices = [135, 245, 65, 390, 215]
    const lines = prices.map((price) => line(price, 1 + Math.floor(Math.random() * 9)))
    const discount = lines.reduce((sum, { unitPriceCents, copies }) => sum + Math.floor((unitPriceCents * copies * 15 + 50) / 100), 0)
    expect(totalsOf(lines, 15).discountCents).toBe(discount)
  })

  it('is zero for an empty cart', () => {
    expect(totalsOf([], 15)).toMatchObject({ subtotalCents: 0, discountCents: 0, totalCents: 0 })
  })
})
