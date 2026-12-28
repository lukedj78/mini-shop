/** The only two cards the shop knows. Both are made up, and any other number is refused. */
export const TEST_CARDS = [
  { number: '4242 4242 4242 4242', accepted: true },
  { number: '4000 0000 0000 0002', accepted: false },
] as const

const digits = (number: string) => number.replace(/[\s-]/g, '')

/** The test card with this number, however it is spaced. */
export const testCard = (number: string) => TEST_CARDS.find((card) => digits(card.number) === digits(number))
