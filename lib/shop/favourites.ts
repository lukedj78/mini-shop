/** The ids in the cookie's text, the latest first, each once. */
export const readIds = (text: string | undefined) => [...new Set((text ?? '').split(',').filter(Boolean))]

/** The list with this project first, or without it. */
export function withMark(ids: string[], productId: string, marked: boolean) {
  const others = ids.filter((id) => id !== productId)
  return marked ? [productId, ...others] : others
}

/** The projects marked, in the order of `ids`. One that is no longer for sale is left out. */
export function favouritesAmong<T extends { id: string }>(products: T[], ids: string[]): T[] {
  const byId = new Map(products.map((product) => [product.id, product]))
  return ids.flatMap((id) => byId.get(id) ?? [])
}
