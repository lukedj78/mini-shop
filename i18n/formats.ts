import type { Formats } from 'next-intl'

export const formats = {
  number: {
    price: { style: 'currency', currency: 'EUR' },
    /** An average vote: 4.5, and 4 rather than 4.0. */
    score: { maximumFractionDigits: 1 },
  },
  dateTime: { day: { day: 'numeric', month: 'long', year: 'numeric' } },
} satisfies Formats
