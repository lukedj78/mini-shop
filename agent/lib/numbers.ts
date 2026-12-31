/** The numbers people write in words. */
export const COUNTS: Record<string, number> = {
  un: 1, una: 1, an: 1, one: 1, due: 2, two: 2, tre: 3, three: 3, quattro: 4, four: 4, cinque: 5, five: 5,
  sei: 6, six: 6, sette: 7, seven: 7, otto: 8, eight: 8, nove: 9, nine: 9, dieci: 10, ten: 10,
}
export const COUNT = `\\d+(?:[.,]\\d+)?|${Object.keys(COUNTS).join('|')}`
/** The same without "un" and "one", which are articles as well. */
export const NUMBER = `\\d+(?:[.,]\\d{1,2})?|${Object.keys(COUNTS).filter((word) => COUNTS[word] !== 1).join('|')}`
