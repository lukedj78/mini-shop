/** The numbers people write in words. */
export const COUNTS: Record<string, number> = {
  un: 1, una: 1, an: 1, one: 1, due: 2, two: 2, tre: 3, three: 3, quattro: 4, four: 4, cinque: 5, five: 5,
  sei: 6, six: 6, sette: 7, seven: 7, otto: 8, eight: 8, nove: 9, nine: 9, dieci: 10, ten: 10,
}
export const COUNT = `\\d+(?:[.,]\\d+)?|${Object.keys(COUNTS).join('|')}`
const ONES = { it: ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'], en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] }
const IN_TENS = {
  it: ['venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'],
  en: ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'],
}
const TEENS = {
  it: ['undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'],
  en: ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'],
}
/** "Venti", "ventuno", "ventotto", "forty-five". */
const TENS = Object.fromEntries([
  ...IN_TENS.it.flatMap((ten, index) => ONES.it.map((one, more) => [(/^[uo]/.test(one) ? ten.slice(0, -1) : ten) + one, (index + 2) * 10 + more])),
  ...IN_TENS.it.flatMap((ten, index) => [[`${ten}tré`, (index + 2) * 10 + 3], [`${ten.slice(0, -1)}un`, (index + 2) * 10 + 1]]),
  ...IN_TENS.en.flatMap((ten, index) => ONES.en.map((one, more) => [`${ten}${one && '-'}${one}`, (index + 2) * 10 + more])),
  ...[...TEENS.it, ...TEENS.en].map((word, index) => [word, (index % 9) + 11]),
]) as Record<string, number>
/** Not one or two: "hai due minuti?" and "wait one minute" are no print time. */
const MINUTES: Record<string, number> = { ...Object.fromEntries(Object.entries(COUNTS).filter(([, count]) => count > 2)), ...TENS }
const HUNDREDS = Object.fromEntries(
  [['due', 'two'], ['tre', 'three'], ['quattro', 'four'], ['cinque', 'five'], ['sei', 'six'], ['sette', 'seven'], ['otto', 'eight'], ['nove', 'nine']].flatMap(([it, en], index) => [
    [it, (index + 2) * 100],
    [en, (index + 2) * 100],
  ]),
)
const IN_WORDS = new RegExp(
  // "Cento", "duecentoventi", "two hundred and twenty". "Hai cinque minuti?" asks for a moment, not for a print.
  // The hours only after a limit, "under twelve hours": "siete aperti ventiquattro ore?" asks for no print.
  `(?<!\\p{L}|-|\\b(?:${IN_TENS.en.join('|')}) )(?!(?<=\\b(?:hai|avete|do you have|have you got) (?:solo |just |only )?)[\\p{L} -]+ min\\p{L}*(?: (?:per|for|to(?! print)|di(?! stampa)|da(?! stamp)|liber[oi]|free|spare)\\b| ?(?:$|[?!.,])))(?<hundred>(?:(?:(?<times>two|three|four|five|six|seven|eight|nine)|a|one) )?hundred(?: and)? ?|(?<volte>due|tre|quattro|cinque|sei|sette|otto|nove)?cent(?:o|(?=ott)) ?)?(?<word>${Object.keys(MINUTES)
    .toSorted((a, b) => b.length - a.length)
    .join('|')
    .replaceAll('-', '[- ]')})?(?= ?mins?(?!\\p{L})| ?minut|(?<=\\b(?:di|in|(?:entro|sotto|sopra|oltre)(?: le)?|massimo|almeno|minimo|fino a|under|below|above|within|than|over|most|least|up to) \\p{L}+(?:[- ]\\p{L}+)?) ?(?:ore|hours)(?!\\p{L})|(?<=(?:or[ae] e|hours? and) \\p{L}+(?:[- ]\\p{L}+)?) ?(?:$|[?!.,]))`,
  'gu',
)
/** One or two, only after a limit or for a print: "meno di due minuti", "under one minute", "da stampare in un minuto". */
const ONE_OR_TWO = /(?<=\b(?:meno di|pi[uù] di|massimo|minimo|almeno|(?:entro|sotto|sopra|oltre)(?: i)?|fino a|under|below|above|within|(?:less|more) than|over|at (?:most|least)|up to) |\b(?:stamp|simil|print)[^,.;:?!]* in )(?:un|una|due|one|two)(?= ?min(?:s?(?!\p{L})|ut))/gu
/** The minutes and the hours in digits: "quaranta minuti", "forty-five minutes", "un’ora e venti". Any other number stays as it is written. */
export const minutesInDigits = (question: string) =>
  question.replace(ONE_OR_TWO, (word) => String(COUNTS[word])).replace(IN_WORDS, (words, hundred?: string, times?: string, volte?: string, word?: string) => {
    if (!hundred && !word) return words
    const hundreds = hundred ? (HUNDREDS[times ?? volte ?? ''] ?? 100) : 0
    return `${hundreds + (word ? (MINUTES[word.replace(' ', '-')] ?? 0) : 0)}${!word && hundred?.endsWith(' ') ? ' ' : ''}`
  })

/** The same without "un" and "one", which are articles as well. */
export const NUMBER = `\\d+(?:[.,]\\d{1,2})?|${Object.keys(COUNTS).filter((word) => COUNTS[word] !== 1).join('|')}`
