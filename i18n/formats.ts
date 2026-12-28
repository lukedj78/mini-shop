import type { Formats } from 'next-intl'

export const formats = {
  number: { price: { style: 'currency', currency: 'EUR' } },
  dateTime: { day: { day: 'numeric', month: 'long', year: 'numeric' } },
} satisfies Formats
