import type { Locale } from '@/i18n/routing'
import { COUNT, COUNTS, NUMBER } from './numbers'

// What a person wants to spend on something similar to a project, read from their question.

/** Less than the project named, no more than an amount, or both. `under` when the amount itself is too much. */
export type Spending = { cheaper?: true; limit?: { cents: number; under: boolean } }

const TENS: Record<string, number> = {
  dieci: 10, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90,
  ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
}
const EURO = '(?:€|eur(?:o|os)?\\b)'
/** "3 euro", "2,45 €", "€3", "euro 3", "due euro e mezzo", "2 euro e cinquanta", "80 centesimi". */
export const AMOUNT = new RegExp(
  [
    `(?<![\\d.,])\\b(?<count>${COUNT}) ?${EURO}(?: (?:e|and) (?:(?<cents>\\d{1,2}|${Object.keys(TENS).join('|')})\\b(?! ?(?:min|or[ae]|h\\b|hour))|(?<half>mezzo|a half)\\b))?`,
    `(?:€|\\beur(?:o|os)?\\b) ?(?<after>\\d+(?:[.,]\\d{1,2})?)(?![.,]?\\d)`,
    `\\b(?<only>\\d+) ?(?:cent|cents|centesimi)\\b`,
  ].join('|'),
  'gu',
)

/** What may stand between a word for the price and the amount: "sotto i", "massimo di", "maximum price of". */
const LINK = "(?: (?:a|ai|agli|di|dei|degli|del|i|gli|è|the|of|is|price|prezzo|spesa|circa|about))*"
const before = (words: string[]) => new RegExp(`(?:${words.join('|')})${LINK}\\s*$`, 'u')
/** That price left out: "sotto i 3 euro", "meno di 3 euro". */
const UNDER = before(['\\bsotto', '\\bmeno(?= (?:di|dei))', '\\binferior\\p{L}+', '\\bunder', '\\bbelow', '\\b(?:less|cheaper|lower) than', '<'])
/** That price included: "al massimo 3 euro", "fino a 3 euro", "tra 1 e 3 euro". */
const UP_TO = before(['\\bmassim[oaie]', '\\bmax(?:imum)?', '\\bfino(?= a)', '\\bentro', '\\bbudget', '\\bup to', '\\bat most', '\\bwithin', `\\b(?:tra|fra|between) (?:${COUNT})(?: ?${EURO})? (?:e|and)`])
/** More than that, unless it is refused: "non voglio spendere più di 3 euro", "without going over 3 euros". */
const OVER = before(['\\bpi[uù](?= di)', '\\boltre', '\\bsopra', '\\bsuper\\p{L}+', '\\b(?:more|higher) than', '\\bover', '\\babove', '\\bexceed\\p{L}*'])
const REFUSED = /\b(?:non|senza|mai|niente|nulla|no|not|never|nothing|without|cannot|can['’]?t|don['’]?t|won['’]?t)\b|n['’]t\b/
/** "Non meno di 3 euro" is the least. */
const AT_LEAST = /\b(?:non|no|not)$/
/** The money at hand: "ho 3 euro", "vorrei spendere 3 euro". */
const AT_HAND = /\b(?:ho|abbiamo|spendere|have|spend)(?: (?:solo|soltanto|circa|only|just|about))*\s*$/
/** The same, first of all or beside what is looked for ("similar" may come after, `SIMILAR_NEXT`): "I bought the vase for €3.90" says what was paid. */
const FOR = /(?:^\s*(?:e |and )?|\b(?:qualcosa|something|anything) |(?:simil|somigli|\blike\b|alternativ).*\b)(?:con|per|for|with)(?: (?:solo|only|just|about|circa))*\s*$/
/** After the amount: "3 euro al massimo", "3 euros or less", "a €3 budget". */
const OR_LESS = /^\s*(?:al massimo|(?:di )?massimo|max\b|o meno|in gi[uù]|at most|(?:at the )?maximum|or (?:less|under|below)|tops|(?:di )?budget)/
/** Said of the project named, not asked for: "il vaso costa meno di 4 euro". */
const SAID = /(?<!\b(?:che|cosa|qualcosa|qual[ei]|that|which|what|anything|something) )\b(?:costa|costava|costs)\b/
const FOR_THEM = /\b(?:con|per|for|with)(?: (?:solo|only|just|about|circa))*\s*$/
const SIMILAR_NEXT = /^[^.,;:?!]*(?:simil|somigli)/
/** The same, just before the price: "the vase is under 4 euros". Not "my budget is", nor "which one similar to the vase is". */
const IS_AT = /^(?!.*(?:simil|somigli|\blike\b|alternativ|budget|prezz|\bprice)).*(?<!\b(?:che|cosa|that|which|what) )(?:(?<!\p{L})(?:è|era)|\b(?:is|was)) $/u
/** What was paid already, when nothing similar is asked for after it: "ho pagato il vaso meno di 4 euro". */
const PAID = /\b(?:pagat[oaie]|speso|comprat[oaie]|acquistat[oaie]|pres[oaie]|costat[oaie]|paid|spent|bought|purchased|(?<!\b(?:have|has) |['’]ve )got|did(?:n['’]?t)? (?:pay|spend))\b(?!.*(?:simil|somigli|\blike\b|alternativ|\bora\b|\badesso\b|\bnow\b))/
/** Money off is not money to spend. */
const DISCOUNT = /^ ?(?:di )?(?:sconto|discount|off\b)/
/** Where the part of the sentence an amount is in begins. A comma or a point inside a number is not one. */
const PART = /[;:?!()]|[.,](?!\d)|\b(?:ma|però|but)\b/

/** Said of what is on sale, not wished for: "il vaso è economico". */
const IT_IS = "(?<!\\b(?:che|qual|cosa|that|which|what) )(?<!\\p{L})(?:è|era|is|was)(?: (?:molto|già|very|already))? |(?<!\\b(?:that|what))['’]s |\\btrovat[oa] "
/** Not a wish to spend less: "non è troppo caro", "it doesn't have to be cheaper". */
const NOT_THAT = "(?:\\b(?:non|not)|n['’]t) (?:(?:è|sia|is|be|deve|devono|need|have|has|must) (?:essere |to be |be )?)?(?:necessariamente |per forza |necessarily )?"
/** "Più economico", "che costi meno", "less pricey". */
const CHEAPER = new RegExp(
  `(?<!(?:${NOT_THAT}|${IT_IS})(?:pi[uù] )?)(?:${[
    '\\b(?:pi[uù] )?economic(?:o|a|i|he)\\b',
    '\\bpi[uù] convenient[ei]\\b',
    '\\bmeno (?:car[oaie]|costos[oaie])\\b',
    '\\b(?:cost|spend|pag)\\p{L}* (?:(?:di|un|un po|molto|tanto|assai|poco)[\'’]? ){0,3}meno\\b(?! (?:di )?(?:tempo|or[ae]|minut))',
    '\\bprezz[oi] (?:pi[uù] bass[oi]|minor[ei]|inferior[ei])\\b',
    '\\ba (?:buon mercato|basso (?:prezzo|costo))\\b',
    '\\brisparmi(?:are|ando)\\b',
    '\\bcheap(?:er|est)?\\b',
    '\\bless (?:expensive|pricey|costly|dear)\\b',
    '\\b(?:cost|spend|pay)\\p{L}* (?:(?:a|bit|little|lot|much|far) ){0,3}less\\b',
    '\\blower(?:[- ]priced?|[- ]cost| in price)\\b',
    '\\baffordable\\b',
    '\\bfor less\\b(?! than)',
  ].join('|')})`,
  'u',
)
/** The project named costs too much: "il vaso è caro", "too expensive", "can't afford it". */
const TOO_DEAR = new RegExp(
  `(?<!${NOT_THAT})(?:${[
    '\\btroppo (?:car[oaie]|costos[oaie])\\b',
    "\\bcost(?:a|ava) (?:(?:un po['’]?|davvero|veramente|proprio) )?(?:troppo|tanto|molto)\\b",
    "\\b(?:ma|però|sembra|pare) (?:(?:un po['’]?|molto|davvero|troppo) )?(?:car[oa]|costos[oa])\\b",
    '(?<!\\p{L})è (?:un po[\'’]? |molto |davvero |proprio |abbastanza )?(?:car[oa]|costos[oa])\\b',
    '\\btoo (?:expensive|dear|pricey|costly)\\b',
    "(?:\\b(?:is|but|looks|seems)|['’]s) (?:(?:a bit|a little|quite|very|really|rather|pretty) )?(?:expensive|pricey|costly)\\b",
    '\\bcosts (?:(?:a bit|a little|really|quite) )?(?:too much|a lot)\\b',
  ].join('|')})|\\b(?:can['’]?t|cannot) afford\\b|\\bnon (?:me l[oa] posso|posso) permetter`,
  'u',
)
/** "Che non sia così caro", "that doesn't cost as much". */
const NOT_SO_DEAR =
  /\b(?:che|ma) non (?:sia|siano|costi|costino) (?:(?:così|tanto|troppo|molto) ?)(?:car[oaie]\b|costos[oaie]\b)?|\b(?:that|which|but)(?:['’]s| is| are)? (?:not|isn['’]t|aren['’]t) (?:so|as|too|that) (?:expensive|pricey|costly|dear)\b|\b(?:doesn|don)['’]?t cost (?:so|as|too|that) much\b/

const MOST = 9

export function spending(asked: string): Spending {
  // "Piu' economico", "max. 3 euro", "budget: 3 euro".
  const question = asked.replace(/\bpiu['’]?(?!\p{L})/gu, 'più').replace(/\b(max|budget|massimo|maximum)\s?[.:](?=\s?(?:€|eur|\d))/g, '$1 ')
  let rest = question
  let limit: Spending['limit']
  for (const match of [...question.matchAll(AMOUNT)].slice(0, MOST)) {
    const { count, cents, half, after, only } = match.groups!
    const start = question.slice(0, match.index).split(PART).at(-1)!
    const end = question.slice(match.index + match[0].length)
    const under = UNDER.exec(start)
    const over = under ? null : OVER.exec(start)
    const words = start.slice(0, (under ?? over)?.index)
    const known = PAID.test(start) || DISCOUNT.test(end) || ((under ?? over) && IS_AT.test(words))
    const wanted = under
      ? !AT_LEAST.test(words.trimEnd()) && !SAID.test(start)
      : over
        ? REFUSED.test(words) && !OR_LESS.test(end)
        : UP_TO.test(start) || AT_HAND.test(start) || FOR.test(start) || (FOR_THEM.test(start) && SIMILAR_NEXT.test(end)) || OR_LESS.test(end)
    // "Che costi meno di 3 euro" says how much: it is not less than the project.
    if (under) rest = rest.replace(`${under[0]}${match[0]}`, ' ')
    if (known || !wanted || limit) continue
    const euros = COUNTS[count ?? ''] ?? Number((count ?? after ?? '0').replace(',', '.'))
    const more = half ? 50 : cents ? (TENS[cents] ?? Number(cents)) : 0
    limit = { cents: Math.max(1, only ? Number(only) : Math.round(euros * 100) + more), under: Boolean(under) }
  }
  const cheaper = CHEAPER.test(rest) || TOO_DEAR.test(rest) || NOT_SO_DEAR.test(rest)
  return { ...(cheaper && { cheaper }), ...(limit && { limit }) }
}

/** A number that ends there, or before a word that says nothing of what it counts: not "3 projects", "3 or 4 hours" nor "two and a half hours". */
const BARE = new RegExp(
  `(?<![\\d.,€\\p{L}]|€ )(?<count>${NUMBER})(?<half> e mezz[ao]| and a half)?(?=\\s*$|\\s*[?!;:)]|\\s*[.,](?!\\d|\\s*(?:${NUMBER})(?!\\p{L}))|\\s+(?:e|ed|ma|però|and|but|che|that|which|al massimo|massimo|max|maximum|tops|o meno|or less|at most|a copia|each|grazie|per favore|please|thanks|simil\\p{L}*|like|come|qualcosa|something)(?!\\p{L})(?! (?:mezz|a half|half|a quarter|un quarto|(?:three|tre) quart|\\d)))`,
  'gu',
)
const SOMETHING_SIMILAR = /simil|somigli|\blike\b|\bcome\b|alternativ|\bpi[uù] |\b(?:meno|less|cheaper|smaller|faster|quicker|qualcosa|niente|nulla|something|anything|nothing|progett[oi]|projects?|designs?|prints?)\b/
/** How old, how big, how many, how it prints or is rated: not what to spend or how long to wait. */
const NOT_A_LIMIT =
  /\b(?:bambin|ragazz|figli|nipot|ann[oi]\b|età|kid|child|toddler|baby|babies|year|age[ds]?\b|person|people|alt[oaie]\b|altezz|larg|lung|profond|grand|misur|diametr|pes[oaie]\b|tall\b|wide\b|long\b|deep\b|big\b|high\b|height|width|size|weigh|strat[oi]\b|layer|spessor|ugell|nozzle|colou?r|vot[oi]\b|stell|rate|rating|star|livell|level|difficolt|copi|pezz|servono|servirebber|(?:me )?ne\b)/
const OF_MONEY = /\b(?:cost(?!e\b)|spend|spes[ae]\b|prezz|pric|budget|pag(?!in)|pay)/
/** "Che si stampi in meno di", "that takes", "tempo massimo". Not "something to print", nor "any prints". */
const OF_TIME = /\b(?:(?:si|che|ci|that|which|it|can) (?:stamp|print|dur|tak|mett|impieg)\p{L}*|tempo|time)((?: \p{L}+)*)$/u

export type Bare = { number: string; half: boolean; at: number; end: number; unit?: 'euro' | 'ore' }

/**
 * The limit said without its unit, "sotto i 3", and the unit when the question tells it: from the nearest word, or from
 * the cents of a price. Only what is surely a limit on something similar: a number in doubt is left alone, as any other.
 */
export function bareLimit(asked: string): Bare | undefined {
  // "Budget: 3" is one thing. The same length, so that the places stay.
  const question = asked.replace(/(?<=\b(?:budget|massim[oa]|max|maximum|prezzo|price|spesa|tempo|time)):/g, ' ')
  // With the price said, only a time may still be missing its unit.
  const priced = Boolean(spending(question).limit)
  for (const match of [...question.matchAll(BARE)].slice(0, MOST)) {
    const { count: number, half } = match.groups!
    const at = match.index
    const end = at + match[0].length
    if (!spending(`${priced ? question.slice(0, at).split(PART).at(-1) : question.slice(0, at)}${number} euro${question.slice(end)}`).limit) continue
    const part = question.slice(0, at).split(PART).at(-1)!
    const link = UNDER.exec(part) ?? UP_TO.exec(part) ?? OVER.exec(part)
    const said = part.slice(0, link?.index).trim()
    const cents = /[.,]\d\d$/.test(number!)
    const ofTime = OF_TIME.exec(said)
    const isTime = ofTime && !OF_MONEY.test(ofTime[1]!)
    if (priced && !(isTime && link)) continue
    const ofMoney = OF_MONEY.test(part) || /\bcheaper than\b/.test(part)
    const alone = said === '' || /^(?:e|ma|and|but|non|not|no|in|per|for|al|ai|ma non|che sia|che siano|that is|that['’]s)$/.test(said)
    if (NOT_A_LIMIT.test(said) || !(alone || ofMoney || ofTime || cents || (link && SOMETHING_SIMILAR.test(said)))) continue
    // "With 3" may be so many people.
    if (!link && !ofMoney && !cents && !OR_LESS.test(question.slice(end))) continue
    return { number: number!, half: Boolean(half), at, end, unit: isTime ? 'ore' : cents || ofMoney ? 'euro' : undefined }
  }
  return undefined
}

/** The amount with its unit, as people write it: "3 euro e mezzo", "2 ore e 30 minuti" for "2,30". */
export function withItsUnit({ number, half }: Bare, unit: 'euro' | 'ore' | 'minuti') {
  const [, hours, minutes] = (unit === 'ore' && /^(\d+),([0-5]\d)$/.exec(number)) || []
  if (hours) return `${hours} ore e ${minutes} minuti`
  return `${number} ${unit}${half ? (unit === 'euro' ? ' e mezzo' : ' e mezza') : ''}`
}

/** What the catalogue is asked for: under 3 euros is 2.99 or less. */
export const affordable = ({ cheaper, limit }: Spending) => ({ ...(cheaper && { cheaper }), ...(limit && { maxPriceCents: Math.max(1, limit.cents - (limit.under ? 1 : 0)) }) })

/** "Meno di quello", "meno di 3,00 €", "3,00 € o meno": how the replies say the price that was asked for. */
export function priceAsked(locale: Locale, { cheaper, limit }: Spending) {
  const it = locale === 'it'
  const price = limit && new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(limit.cents / 100)
  const most = limit && (limit.under ? `${it ? 'meno di' : 'less than'} ${price}` : `${price} ${it ? 'o meno' : 'or less'}`)
  return [cheaper && (it ? 'meno di quello' : 'less than that one'), most].filter(Boolean).join(it ? ' e ' : ' and ')
}
