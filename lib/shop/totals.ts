export type Totals = { subtotalCents: number; discountPercent: number; discountCents: number; totalCents: number }

/** The PRD's rules on amounts: a line is price × copies, the discount is a percentage of the subtotal, the total is what is left. */
export function totalsOf(lines: { unitPriceCents: number; copies: number }[], discountPercent = 0): Totals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.copies, 0)
  const discountCents = toCents(toEuros(subtotalCents) * toRate(discountPercent))
  return { subtotalCents, discountPercent, discountCents, totalCents: subtotalCents - discountCents }
}

const toEuros = (cents: number) => cents / 100
const toCents = (euros: number) => Math.round(euros * 100)
const toRate = (percent: number) => percent / 100
