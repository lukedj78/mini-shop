export type Totals = { subtotalCents: number; discountPercent: number; discountCents: number; totalCents: number }

/**
 * The PRD's rules on amounts: a line is price × copies, the discount is a percentage of the subtotal rounded once to
 * the nearest cent (half a cent goes up), the total is what is left. In whole numbers, so nothing is lost on the way.
 */
export function totalsOf(lines: { unitPriceCents: number; copies: number }[], discountPercent = 0): Totals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.copies, 0)
  const discountCents = Math.floor((subtotalCents * discountPercent + 50) / 100)
  return { subtotalCents, discountPercent, discountCents, totalCents: subtotalCents - discountCents }
}
