import type { MockModelRequest, MockModelResponse } from 'eve/evals'
import type { Locale } from '@/i18n/routing'
import type { PlainOrder, PlainProject } from '@/lib/shop/plain'
import { COUNT, COUNTS, minutesInDigits } from './numbers'
import { affordable, AMOUNT, bareLimit, priceAsked, spending, withItsUnit, type Bare, type Spending } from './spending'

// The assistant's fixed answers. It works as a language model would: it reads the question, asks a tool, and writes
// from what the tool returned. It never states a fact of its own about a project or an order.

/** The words each project is asked for by, in both languages. */
const NAMED: [RegExp, string][] = [
  [/trottol|spinning top/, 'trottola'],
  [/ingranagg|\bgears?\b/, 'ingranaggio-a-sedici-denti'],
  [/paralum|lampshade/, 'paralume-a-coste'],
  [/manopol|\bknobs?\b/, 'manopola-zigrinata'],
  [/portapenn|pen holder/, 'portapenne-esagonale'],
  [/\brazz[oi]\b|rocket/, 'razzo-da-scrivania'],
  [/\btorr[ei]\b|scacch|\brooks?\b|chess/, 'torre-degli-scacchi'],
  [/\bvas[oi]\b|\bvases?\b/, 'vaso-a-spirale'],
]

/** What each kind of person is usually happy with, the best first. Only ids the catalogue returns are ever proposed. */
const TASTES: [RegExp, string[]][] = [
  [/bambin|figli|gioc|regal|child|kid|toy|play|gift/, ['trottola', 'razzo-da-scrivania', 'torre-degli-scacchi']],
  [/scrivania|ufficio|penn|studio|desk|office|\bpens?\b/, ['portapenne-esagonale', 'razzo-da-scrivania', 'trottola']],
  [/casa|fior|piant|luce|lampad|home|house|flower|plant|light|lamp/, ['vaso-a-spirale', 'paralume-a-coste']],
  [/ripar|ricambi|pezz|perno|mobil|repair|spare|\bparts?\b|shaft/, ['manopola-zigrinata', 'ingranaggio-a-sedici-denti']],
  [/piccol|veloc|consigli|suggeri|propon|cerco|stampar|small|quick|fast|recommend|suggest|looking for|print/, ['trottola', 'manopola-zigrinata', 'torre-degli-scacchi']],
]

type Rating = NonNullable<PlainProject['rating']>

const TEXT = {
  it: {
    hello: 'Posso consigliarti un progetto da stampare o dirti dei tuoi ordini. Che cosa cerchi?',
    recommend: ({ name, printMinutes, description }: PlainProject) => `Ti consiglio ${name}: si stampa in ${duration('it', printMinutes)}. ${description}`,
    about: ({ name, price, printMinutes, description }: PlainProject) => `${name} costa ${price} a copia e si stampa in ${duration('it', printMinutes)}. ${description}`,
    aboutMany: ({ name, price, printMinutes }: PlainProject) => `${name} costa ${price} a copia e si stampa in ${duration('it', printMinutes)}.`,
    rated: ({ average, reviews }: Rating) => `Voto medio ${average} su 5, con ${reviews} ${reviews === 1 ? 'recensione' : 'recensioni'}.`,
    best: ({ name, printMinutes }: PlainProject, { average, reviews }: Rating) =>
      `Il più apprezzato è ${name}: ${average} su 5, con ${reviews} ${reviews === 1 ? 'recensione' : 'recensioni'}. Si stampa in ${duration('it', printMinutes)}.`,
    noRatings: 'Nessun progetto ha ancora recensioni, quindi non so dirti qual è il più apprezzato.',
    noRatingsWithin: (time: Time) => `Tra i progetti che si stampano in ${timeAsked('it', time)} nessuno ha ancora recensioni.`,
    similar: (names: string[], { cheaper, limit }: Spending) => {
      const [one, many] = limit ? [' entro quel prezzo', ' entro quel prezzo'] : cheaper ? [' che costa meno', ' che costano meno'] : ['', '']
      return names.length === 1 ? `Il più simile${one} è ${names[0]}.` : `I più simili${many} sono ${new Intl.ListFormat('it').format(names)}.`
    },
    noneSimilarFor: (spending: Spending, time?: Time) => `Nessun progetto simile costa ${priceAsked('it', spending)}${time ? ` e si stampa in ${timeAsked('it', time)}` : ''}.`,
    noneSimilar: 'Non ho progetti simili a quello.',
    noneSimilarWithin: (time: Time) => `Nessun progetto simile si stampa in ${timeAsked('it', time)}.`,
    similarToWhich: 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.',
    eurosOrHours: ({ number, half }: Bare) => `Intendi ${number} euro${half ? ' e mezzo' : ''} o ${number} ${number === '1' ? 'ora' : 'ore'}${half ? ' e mezza' : ''} di stampa?`,
    comments: 'Che cosa ne dicono le persone non lo vedo: si legge nella sua pagina.',
    bought: 'Che cosa hanno comprato gli altri non lo vedo: quando si può dire, è scritto nella sua pagina.',
    boughtByOthers: 'Che cosa hanno comprato gli altri non lo vedo. Posso consigliarti un progetto: che cosa cerchi?',
    howToGet: 'Per aggiungere un progetto usa il pulsante nel catalogo: io posso solo consigliare.',
    buy: 'Io posso solo consigliare: non compro e non cambio il carrello. Aggiungi i progetti dal [catalogo](/#progetti), poi trovi il codice sconto e il pagamento nel [carrello](/cart).',
    noneWithin: (time: Time) => `Nessun progetto si stampa in ${timeAsked('it', time)}.`,
    signIn: 'Per parlarti dei tuoi ordini devo sapere chi sei. [Entra](/login?next=/orders) e chiedimelo di nuovo.',
    noOrders: 'Non hai ancora ordini.',
    notFound: (number: number) => `Non trovo un ordine ${number} tra i tuoi.`,
    order: ({ number, date, total, discount }: PlainOrder, latest: boolean) =>
      `${latest ? `Il tuo ultimo ordine è il ${number}` : `L’ordine ${number} è`} del ${date}, confermato. Hai pagato ${total}${discount ? `, con uno sconto di ${discount}` : ''}.`,
    contents: (list: string) => `Contiene ${list}.`,
    copies: (count: number, name: string) => `${count} ${count === 1 ? 'copia' : 'copie'} di ${name}`,
    open: (number: number, path: string) => `[Apri l’ordine ${number}](${path})`,
  },
  en: {
    hello: 'I can recommend a design to print or tell you about your orders. What are you looking for?',
    recommend: ({ name, printMinutes, description }: PlainProject) => `I recommend ${name}: it prints in ${duration('en', printMinutes)}. ${description}`,
    about: ({ name, price, printMinutes, description }: PlainProject) => `${name} costs ${price} a copy and prints in ${duration('en', printMinutes)}. ${description}`,
    aboutMany: ({ name, price, printMinutes }: PlainProject) => `${name} costs ${price} a copy and prints in ${duration('en', printMinutes)}.`,
    rated: ({ average, reviews }: Rating) => `Average rating ${average} out of 5, from ${reviews} ${reviews === 1 ? 'review' : 'reviews'}.`,
    best: ({ name, printMinutes }: PlainProject, { average, reviews }: Rating) =>
      `The best rated is ${name}: ${average} out of 5, from ${reviews} ${reviews === 1 ? 'review' : 'reviews'}. It prints in ${duration('en', printMinutes)}.`,
    noRatings: 'No design has reviews yet, so I can’t tell you which is the best rated.',
    noRatingsWithin: (time: Time) => `None of the designs that print in ${timeAsked('en', time)} has reviews yet.`,
    similar: (names: string[], { cheaper, limit }: Spending) => {
      const [one, many] = limit ? [' within that price', ' within that price'] : cheaper ? [' that costs less', ' that cost less'] : ['', '']
      return names.length === 1 ? `The most similar${one} is ${names[0]}.` : `The most similar${many} are ${new Intl.ListFormat('en').format(names)}.`
    },
    noneSimilarFor: (spending: Spending, time?: Time) => `No similar design costs ${priceAsked('en', spending)}${time ? ` and prints in ${timeAsked('en', time)}` : ''}.`,
    noneSimilar: 'I have no designs similar to that one.',
    noneSimilarWithin: (time: Time) => `No similar design prints in ${timeAsked('en', time)}.`,
    similarToWhich: 'Similar to which design? Tell me its name, for example Spiral vase.',
    eurosOrHours: ({ number, half }: Bare) => {
      const [amount, s] = [`${number}${half ? ' and a half' : ''}`, number === '1' && !half ? '' : 's']
      return `Do you mean ${amount} euro${s} or ${amount} hour${s} of printing?`
    },
    comments: 'I can’t see what people say about it: you can read it on its page.',
    bought: 'I can’t see what others bought: when it can be told, it is on its page.',
    boughtByOthers: 'I can’t see what others bought. I can recommend a design: what are you looking for?',
    howToGet: 'To add a design, use the button in the catalogue: I can only recommend.',
    buy: 'I can only recommend: I don’t buy and I don’t change the cart. Add designs from the [catalogue](/#progetti), then find the discount code and the payment in the [cart](/cart).',
    noneWithin: (time: Time) => `No design prints in ${timeAsked('en', time)}.`,
    signIn: 'To talk about your orders I need to know who you are. [Sign in](/login?next=/orders) and ask me again.',
    noOrders: 'You have no orders yet.',
    notFound: (number: number) => `I can’t find an order ${number} among yours.`,
    order: ({ number, date, total, discount }: PlainOrder, latest: boolean) =>
      `${latest ? `Your latest order is ${number}, from` : `Order ${number} is from`} ${date}, confirmed. You paid ${total}${discount ? `, with a discount of ${discount}` : ''}.`,
    contents: (list: string) => `It contains ${list}.`,
    copies: (count: number, name: string) => `${count} ${count === 1 ? 'copy' : 'copies'} of ${name}`,
    open: (number: number, path: string) => `[Open order ${number}](${path})`,
  },
}

function duration(locale: Locale, minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const words = locale === 'it' ? { hour: 'ora', hours: 'ore', minute: 'minuto', minutes: 'minuti', and: ' e ' } : { hour: 'hour', hours: 'hours', minute: 'minute', minutes: 'minutes', and: ' and ' }
  return [hours > 0 && `${hours} ${hours === 1 ? words.hour : words.hours}`, rest > 0 && `${rest} ${rest === 1 ? words.minute : words.minutes}`].filter(Boolean).join(words.and)
}

/** A half or some quarters of an hour, said alone or after the hours. */
const PART = "mezz(?:[ao] |[^\\p{L}\\d])?ora\\b|(?:tre|3) quarti d.ora|un quarto d.ora|half an hour|(?:three|3) quarters of an hour|(?:a |one )?quarter of an hour"
/** "2 ore", "un’ora", "3,5 hours", with all that follows them: "3 ore e 20 minuti", "3h20", "un’ora e un quarto", "two and a half hours". One time, whole. */
const HOURS = new RegExp(
  `(?<!half |quarters? of )\\b(${COUNT})(?: (?:and|e) (a half|a quarter|three quarters|mezz[ao]))?\\s*['’]?\\s*(?:or(?:[ae]|ett[ae])\\b|hours?\\b|h(?=\\d|\\b))` +
    `(?:\\s*(?:e|and|,)?\\s*(\\d+)(?=\\s*min|\\s*$|\\?)(?:\\s*min\\p{L}*)?| (?:e|and) (${PART}|mezz[ao]\\b|(?:tre|3) quarti\\b|un quarto\\b|a half\\b|(?:three|3) quarters\\b|a quarter\\b))?`,
  'gu',
)
const MINUTES = /\b(\d+)\s*min\p{L}*/gu
const PARTS = new RegExp(PART, 'gu')

const partOfHour = (words: string) => (/tre|three|3/.test(words) ? 45 : /quart/.test(words) ? 15 : 30)

/** Before the time, when longer prints are wanted: "più di 3 ore", "che superi le 3 ore", "that takes over 3 hours". */
const OVER =
  /(?:\b(?:(?:pi[uù]|maggior[ei]|superior[ei])(?: (?:lung[oahie]+|a lungo|tempo))? (?:di|del|delle|dei|a|alle|ai)|(?:oltre|sopra)(?: (?:a|le|alle))?|super(?:i|a)(?:no)?(?: le)?|more than|longer than|over|above)|\+ di)\s*$/
/** The same, that time included: "almeno 3 ore", "non meno di 3 ore". */
const FROM = /\b(?:almeno|minimo|at least|a minimum of|minimum|(?:non|no|not) (?:meno di|less than|under))\s*$/
/** After the time: "3 ore o più", "3 hours or more", "da 3 ore in su". Not "3 ore o più veloce". */
const OR_MORE = /^\s*(?:in su|in poi|and (?:up|over|more)|(?:o (?:di )?pi[uù]|or (?:more|longer|over))(?! ?(?:o meno|or less|veloc|rapid|cort|brev|piccol|semplic|economic|quick|fast|short|small|simpl|cheap)))(?!\p{L})/u
/** The longer prints are named to be left out, in the same part of the sentence: "niente sopra le 3 ore", "avoid anything over 3 hours". */
const UNWANTED =
  /\b(?:non|niente|nulla|nessun[oa]?|mai|neanche|nemmeno|neppure|né|(?:senza|without)(?! (?:support|colla|glue|fretta|problem))|odi[oa]|detest\p{L}*|hate|dislike|evit\p{L}*|esclu\p{L}*|tranne|eccetto|salvo|not|no|nothing|none|never|cannot|(?:can|don|doesn|didn|won|wouldn|shouldn|couldn|mustn|isn)['’]?t|avoid\p{L}*|exclud\p{L}*|except|skip)(?!\p{L})/u
/** Looking for them is not leaving them out: "non trovo niente che duri più di 3 ore", "non hai niente sopra le 3 ore?". */
const LOOKED_FOR = /(?:\bnon (?:riesco a |sono riuscit[oa] a )?trov\p{L}*|\bnon (?:hai|avete|c['’]è|ci sono)(?!\p{L})|\b(?:can|do|did|could)(?:not|n?['’]?t| not) (?:seem to )?find\b|\b(?:don['’]?t you have|isn['’]?t there|haven['’]?t you)\b)(?: (?:niente|nulla|nessun\p{L}*|anything))?/u
/** Where another part of the sentence begins: "non ho fretta e vorrei…". */
const PART_OF_SENTENCE = /[,.;:?!]|\b(?:ma|però|but)\b|\b(?:e|ed|and|so|quindi) (?=(?:vorrei|voglio|cerco|mi (?:serv|piac)|preferi|fammi|dammi|i want|i['’]d|i would|i need|i['’]m|show|give)\b)/
/** Refused after it was said: "più di 3 ore è troppo", "over 3 hours is no good", "più di 3 ore? No grazie". */
const REFUSED = /\b(?:non|not)\b(?! (?:tropp|too))|\bno\b|n['’]t\b|\b(?:won|isn|can|doesn|don)t\b|(?<!\bnon )\b(?:tropp[oe]|esagerat[oaie]|eccessiv[oaie])\b|(?<!\p{L})(?:è|sono) (?:tant|molt)[oaie]\b|(?<!\p{L})(?:è|sono|is|are) (?:un|a) problem\p{L}*|\b(?:is|are) (?:a lot|a long time)\b|(?<!\bnot )\btoo (?:long|much|slow)\b/u
/** Accepted, though said with a "no": "più di 3 ore non è un problema", "over 3 hours is no problem". */
const NO_TROUBLE =
  /(?<!\p{L})(?:non (?:è|sono|sarebbe|sarebbero|c['’]è) (?:un |alcun |nessun )?problem\p{L}*|non (?:mi|ci) (?:spavent|disturb|dispiac|pes|preoccup)\p{L}*|(?:not|isn['’]?t|aren['’]?t|wouldn['’]?t be|won['’]?t be) (?:a |any )?problem|(?:is |are )?no problem|(?:i )?(?:don['’]?t|do not) mind)(?!\p{L})/gu
/** What is asked of the print, not of its time: "più di 3 ore che non abbia bisogno di supporti". Not "che non ho", said of the person. */
const OF_THE_PRINT = /^\s*(?:che|that|which)\b(?! (?:non )?(?:ho|abbiamo|posso|possiamo|voglio|vogliamo|mi|ci|i|we)\b)/
/** Where what is said of a time ends. */
const NEXT_PART = /\?(?! ?no\b)|[,.;:!]|\b(?:ma|però|but|e|ed|and)\b/
/** Quicker ones are wanted: a long time in the question is what the person has seen already, not what they look for. */
const QUICKER = /\bpi[uù] (?:veloc|rapid|cort|brev)|\b(?:fast|quick|short)er\b|\bmeno tempo\b|\bless time\b/
/** Said of a project already known, "il vaso ci mette più di 5 ore", not asked for: "che ci mette", "what takes". */
const SAID_OF_ONE = /\b(?:ci (?:mett|vuole|vogliono)\p{L}*|richied(?:e|ono)|dura(?:no)?|impiega(?:no)?|takes?|needs?|requires?)$/u
const ASKED = /\b(?:che|cosa|cos['’]|chi|qual[ei]?|quant[ie]|qualcosa|that(?! one)|which|what|any|anything|something|ones)\b/

/** The time at hand, not the print's: "ho più di 3 ore, che cosa stampo?". Nor is "poco più di un’ora" a long print. */
const AT_HAND = /(?:\b(?:ho|abbiamo|avrei|have|got|poco|po|appena|quasi|just|slightly|little|bit|somewhat|hardly|barely)|po['’]|['’]ve)\s*(?:a )?$/

/** The print time asked for, in minutes: the longest, the shortest, or both. `over` when the shortest itself is not wanted. */
type Time = { max?: number; min?: number; over?: boolean }

/** Between the two ends of a range. */
const RANGE = /^\s*(?:e|ed|a|ad|o|and|to|or|[-–])\s*(?:le |the )?$/

/** How much of the question around a time says what is meant by it: enough for a sentence, and a long message costs no more. */
const AROUND = 120

/** Every time in the question, in minutes. */
function times(question: string) {
  const found: { at: number; end: number; minutes: number; hours: boolean }[] = []
  const add = (pattern: RegExp, minutes: (match: RegExpExecArray) => number) => {
    for (const match of question.matchAll(pattern)) {
      const at = match.index
      const end = at + match[0].length
      // "3 ore e 20 minuti" is one time, not two.
      if (!found.some((each) => at < each.end && end > each.at)) found.push({ at, end, minutes: Math.max(1, Math.round(minutes(match))), hours: pattern === HOURS })
      if (found.length > 9) return
    }
  }
  add(HOURS, ([, count = '', between, minutes, part]) => {
    const words = between ?? part
    return (COUNTS[count] ?? Number(count.replace(',', '.'))) * 60 + (minutes ? Number(minutes) : words ? partOfHour(words) : 0)
  })
  add(MINUTES, ([, count]) => Number(count))
  add(PARTS, ([words]) => partOfHour(words))
  return found.toSorted((a, b) => a.at - b.at)
}

/** Whether a time is the shortest wanted. Anything unclear is a longest, which is what people mostly ask for. */
function isShortest(before: string, after: string) {
  const longer = OVER.exec(before) ?? FROM.exec(before)
  if (!longer && !OR_MORE.test(after)) return false
  const said = longer ? before.slice(0, longer.index) : before
  const part = said.split(PART_OF_SENTENCE).at(-1) ?? ''
  if (SAID_OF_ONE.test(part.trimEnd()) && !ASKED.test(part)) return false
  return !UNWANTED.test(part.replace(LOOKED_FOR, '')) && !AT_HAND.test(said) && (OF_THE_PRINT.test(after) || !REFUSED.test(after.replace(OR_MORE, '').replace(NO_TROUBLE, '').split(NEXT_PART)[0] ?? ''))
}

/** How long the print may take: "meno di un'ora", "due ore e mezza", "in 40 minuti", "più di 3 ore". Never under a minute, the least the catalogue can be asked for. */
function printTime(question: string): Time | undefined {
  const quicker = QUICKER.test(question)
  const all = times(question).map((each) => {
    const before = question.slice(Math.max(0, each.at - AROUND), each.at)
    return { ...each, over: OVER.test(before), shortest: !quicker && isShortest(before, question.slice(each.end, each.end + AROUND)) }
  })
  if (all.length === 0) return undefined
  const longest = all.filter((each) => !each.shortest)
  // Minutes beside hours are mostly of something else: "tra 20 minuti esco, che cosa si stampa in 2 ore?".
  let last = longest.find(({ hours }) => hours) ?? longest[0]
  // "Da un’ora a 3 ore" ends at the second.
  for (const next of longest) if (last && next.at > last.at && RANGE.test(question.slice(last.end, next.at))) last = next.minutes > last.minutes ? next : last
  const max = last?.minutes
  const shortest = all.find((each) => each.shortest)
  // "Massimo 3 ore, più di 3 ore non posso": the two leave nothing between them.
  return shortest && (max === undefined || max > shortest.minutes) ? { max, min: shortest.minutes, over: shortest.over } : { max }
}

/** What the catalogue is asked for. It knows whole minutes: more than 180 is 181 or more. */
const within = (time?: Time) => ({ maxPrintMinutes: time?.max, ...(time?.min && { minPrintMinutes: time.min + (time.over ? 1 : 0) }) })

/** "3 ore o meno", "più di 3 ore", "3 ore o più": how the replies say the time that was asked for. */
function timeAsked(locale: Locale, { max, min, over }: Time) {
  const it = locale === 'it'
  const least = min && (over ? `${it ? 'più di' : 'more than'} ${duration(locale, min)}` : `${duration(locale, min)} ${it ? 'o più' : 'or more'}`)
  const most = max && `${duration(locale, max)} ${it ? 'o meno' : 'or less'}`
  return [least, most].filter(Boolean).join(it ? ' e ' : ' and ')
}

/**
 * An order by its number: "l'ordine 1001", "order no. 1001", "ordine n° 1001". Any other number, such as a year, is not
 * one, and neither is a number of copies: "order 2 rockets".
 */
function orderNumber(question: string) {
  const [, number] = /(?:ordin[ei]|\borders?)\s+(?:(?:numero|number|nr|no|n)?[.°:#]*\s*)(\d{3,9}\b|\d{1,2}\b(?!\s+\p{L}))/u.exec(question) ?? []
  return Number(number) || undefined
}

/** What was already done: "how much did I pay with the discount?" */
const PAST = /speso|spent|pagat|\bpaid\b|comprat|acquistat|ordinat|bought|\bordered\b|\bdid i (buy|order|pay|spend|use)\b/
const ORDERS = /\bordin[ei]\b|\border(s|ed)?\b|\bacquist[oi]\b|purchase/
const TELL = /ved|mostr|dimmi|dammi|saper|stato|dettagl|elenc|lista|total|quant|quali|\bshow\b|\bsee\b|\btell\b|\blist\b|status|detail|how much|which|what/
const BUY = /compra|acquista\b|aggiung|metti|togli|carrello|sconto|codice|\bpaga(re)?\b|\bordina(mi|re)?\b|\bbuy\b|\badd\b|\bremove\b|\bcart\b|discount|\bcode\b|\bpay\b|(fai|fammi|place|make).*(ordine|order)/

/** What is still to be done, whatever else the question names: "what code can I use on my order?" */
const AHEAD = /metti|aggiung|togli|carrello|\bcart\b|\badd\b|\bremove\b|applic(?!at)|\bapply\b|prossim|\bnext\b|(posso|can i) us|come (si|posso|faccio a|devo) (pag|compr|ordin)|how (to|do i|can i|should i) (pay|buy|order)|compra.*(di nuovo|ancora)|(buy|order)\b.*\bagain\b/

/** "Anything similar?" */
const SIMILAR = /\bsimil[ei]\b|somigli|\bsimilar\b/
/** The same, but only beside a project's name and when nothing is paid or bought: "something like a toy" asks for advice, "an alternative to the card for the vase" how to pay. */
const LIKE = /\balternativ[ae]\b|\balternatives?\b|\b(something|anything|more) like\b/
/**
 * The same with words between, "anything else that looks like the vase", and only when what it is like comes after, by name or as "it": "what does the vase
 * design look like in blue?" asks about the vase. People only like a thing: "does anyone else like the vase?".
 */
const LIKE_AFTER =
  /\b(something|anything|things?|more|another|(?<!\bno )ones?|projects?|designs?|models?|prints?)( else)?( (do )?you (have|sell)| have you got| there)?( that| which)?( are| is|['’]s| looks?)?( a bit| a little| quite| just| much)? like\b|(^|\b(any|(?<!\b(do|did|does|would|will) )some|have|got|there|see|show me|find|want|need) )others?( that| which)?( are| is| looks?)? like\b|\b(what|which) others (are|look) like\b|\bwhat else (do you (have|sell) |have you got |is there )?((that |which )?(is|are|looks?) )?like\b/
/**
 * The same in Italian, where "come" is also "how" and "as". Only a request that begins so, "hai qualcosa come il vaso?", and only for the
 * project itself: "un vaso" is any vase, and "come vaso" is what it is wanted as.
 */
const THE_PROJECT = `(?:(?:il |lo |la |l['’]|i |gli |le |quel |quello |quella |quell['’])(?:${NAMED.map(([words]) => words.source).join('|')})|(?:trottola|ingranaggio a sedici|paralume a coste|manopola zigrinata|portapenne esagonale|razzo da|torre degli|vaso a spirale)\\b)`
const LIKE_THAT = new RegExp(
  `(?:^|[.,;:!?] ?)(?:(?:ciao|salve|buongiorno|ehi|e|ma|sì|ok|scusa) ?,? ?)*(?:(?:vorrei|voglio|cerco|sto cercando|cercavo|hai|avete|avresti|c['’]è|ci sono|ce n['’]è|esiste|esistono|mi serve|mi servirebbe|mostrami|fammi vedere|trovami|proponimi|consigliami|suggeriscimi|(?:mi )?(?:consigli|suggerisci|proponi|mostri|trovi|fai vedere)|(?:vorrei|voglio) (?:stampare|vedere|trovare|avere)|vendete) )?` +
    `(?:(?:(?:anche|solo|un|una|uno|degli|dei|qualche) )*(?:qualcosa|qualcos['’]altro|cos[ae]|altr[oi]|progett[oi]|modell[oi]|disegn[oi]|oggett[oi]|niente|nulla|uno|una)(?: d['’]altro)?(?: (?:di )?(?:(?:più|piu|meno|un po['’]?|molto) )*(?!che |si |come )\\p{L}+)?(?: che (?:sia|siano|è))? come ${THE_PROJECT}|(?:uno|una) come ${THE_PROJECT}|come ${THE_PROJECT}.*\\bma (?:più|piu|meno|un po|che |di |con |senza |in |non ))`,
  'u',
)

const NAME = `(?:${NAMED.map(([words]) => words.source).join('|')})`
/** Less than a project named: "qualcosa di più economico del vaso", "anything cheaper than the spiral vase?". */
const CHEAPER_THAN = new RegExp(
  "(?:\\bpi[uù] (?:economic|convenient)\\p{L}*|\\bmeno (?:car|costos)[oaie]|\\bcost\\p{L}* (?:di )?meno) (?:di|del|dello|della|dei|degli|delle|dell['’]) ?(?:quel(?:lo|la|l['’])? ?|un[oa]? |tuo |vostro )?" +
    `${NAME}|\\b(?:cheaper|less (?:expensive|pricey|costly)|cost(?:s|ing)? less|for less) than (?:\\p{L}+ ){0,3}${NAME}`,
  'u',
)
/** Too dear, and something else is asked for: "il vaso costa troppo, hai di meglio?", "it's too expensive, anything cheaper?". */
const SOMETHING_ELSE =
  /\b(?:hai|avete|c['’]è|ci sono) (?:di meglio|altro|altri progetti)(?!\p{L})|\b(?:qualcosa|niente|nulla|qualcos['’]altro|cos['’]altro|d['’]altro|che altro|something|anything|what else|what better)\b|\b(?:un[oa]|quell[oaei]|altr[oaie]) (?:pi[uù] (?:economic|convenient)|meno (?:car|costos))|\b(?:any|some|a|the|other) (?:cheaper|less expensive)\b/u

/** What it costs, or how long it takes, is asked of the project named: "un progetto come il vaso quanto costa?". */
const HOW_MUCH = /\bquant[oa]\b/
/** Before the name of a project to leave out: "but not the rocket". */
const EXCEPT = /\b(non|né|don['’]?t|do not|nor|tranne|eccetto|salvo|esclus[oa]|a parte|oltre|senza|not|besides|except|excluding|without|other than|apart from)( \p{L}+['’]?){0,3}\s*$/u

const PAYING = /\bpag(o|a|are|amento|amenti)\b|\bpay(ing|ment|ments)?\b/

/** From the name of a project left out to the next, in the same breath: "vaso e alla ", "vase or the ". */
const AND_ALSO = /^[^,.;:?!]* (e|ed|o|né|and|or|nor) (\p{L}+['’]? ?)?$/u

/** The projects a question names, in its order. */
const namedIn = (question: string) =>
  NAMED.flatMap(([words, id]) => ({ id, at: question.search(words) }))
    .filter(({ at }) => at >= 0)
    .toSorted((a, b) => a.at - b.at)

/** Those of them it does not leave out: "the vase, not the rocket". Left out all of them, they are all it is about. */
function wantedOf(question: string, named: { id: string; at: number }[]) {
  const left = new Set<string>()
  named.forEach(({ id, at }, index) => {
    const before = named[index - 1]
    // "Besides the vase and the top": what is said of the first is said of the second.
    if (EXCEPT.test(question.slice(0, at)) || (before && left.has(before.id) && AND_ALSO.test(question.slice(before.at, at)))) left.add(id)
  })
  const wanted = named.filter(({ id }) => !left.has(id))
  return wanted.length > 0 ? wanted : named
}

/** Something that costs less than the one project named. Two of them are compared: "il razzo è più economico del vaso?". */
const cheaperAsked = (question: string) => CHEAPER_THAN.exec(question) ?? (spending(question).cheaper ? SOMETHING_ELSE.exec(question) : null)

const likeAfter = (question: string) => {
  const like = LIKE_AFTER.exec(question)
  const after = like ? question.slice(like.index + like[0].length) : ''
  // "I love the vase, any designs like it?" points back at it.
  return /^ (it|them|this|that|these|those)\b(?! (photo|picture|image|drawing|one in the))/.test(after) || NAMED.some(([words]) => words.test(after)) ? like : null
}

/** The project others must be like, and those not wanted: "I like the vase, anything similar but not the rocket?". */
function similarAsked(question: string) {
  const named = namedIn(question)
  const similar = SIMILAR.exec(question)
  const buying = BUY.test(question)
  // "Can I pay for the vase with PayPal or similar?" is about paying.
  // "Can I buy a vase or similar?" is not: there the words before "or" name a project.
  const [, before] = /((?:\S+ )?\S+) (?:o|or) $/.exec(question.slice(0, similar?.index ?? 0)) ?? []
  const besides = before && PAYING.test(question) && !NAMED.some(([words]) => words.test(before))
  const asked = besides ? null : (similar ?? (buying || aboutOrders(question) ? null : LIKE.exec(question) ?? likeAfter(question) ?? (HOW_MUCH.test(question) ? null : (LIKE_THAT.exec(question) ?? (wantedOf(question, named).length === 1 ? cheaperAsked(question) : null)))))
  if (!asked) return undefined
  // "Besides the vase, anything similar?" names only the model.
  const models = wantedOf(question, named)
  const model = models.find(({ at }) => at > asked.index) ?? models.at(-1)
  return model && { likeId: model.id, without: named.filter((each) => !models.includes(each)).map(({ id }) => id) }
}

/** "Which one is the best rated?" */
const BEST_RATED =
  /pi[uù] (apprezzat|amat|votat|piaciut)|(meglio|pi[uù]) (recensit|valutat)|(vot[oi]|valutazion[ei]|recension[ei]) (pi[uù] alt|miglior)|miglior[ei]? (vot[oi]|recension|valutazion)|piac(e|iono) di pi[uù]|(best|top|highest)[- ](average[- ])?(rated|reviewed|rating|reviews)|rated (the )?highest|most (loved|liked|appreciated)/
/** "Who reviewed it?", "What do people say about it?": what others think of a project, not what the assistant thinks. */
const OPINIONS =
  /recensi|comment|(?<!\btu[ao] (\w+ )?)(\bopinion|\bparer[ei]\b)(?<!\byour (\w+ )?opinion)|\b(dicono|pensano)\b|\bhanno (detto|scritto|pensato)\b|\bsi dice (di|de|su)|\b(dice|pensa)\b.*\bla gente\b|\bla gente\b.*\b(dice|pensa)\b|\breview(s|ed)?\b|\bfeedback\b|\b(people|customers|buyers|users|others|they|(any|some|every)(one|body))\b.*\b(say(s|ing)?|said|think(s|ing)?|thought)\b/
/** What was said of it, with nobody named or anybody at all: "che cosa è stato detto?", "has anything been said?". Not what somebody told the person asking. */
const SAID = /(?<!\b(mi|ti|ci|gli|le|vi) (è )?)\b((stat[oaie]|viene|vengono|si è|(qualcuno|nessuno|qualcun altro|chi|la gente) ha) dett[oaie]|ha detto (la gente|chi)|(qualcuno|nessuno|qualcun altro) dice|cosa si dice)\b(?! (che|di|il|lo|la|i|gli|le|un|uno|una) )|\bcosa (dice|ha detto)\b.*\b(la gente|chi(?! vende))\b|\b(la gente|chi(?! vende))\b.*\bcosa (dice|ha detto)\b|\bchi dice qualcosa\b|\b(stanno dicendo|si sta dicendo|sta dicendo la gente|dicevano|(diceva|pensava|ha pensato) la gente)\b(?! che\b)|\b(been|being|is|are|was|were|things|what['’]s) said\b(?! that\b)/
const WRITTEN = /\b(scriv(e|ono|eva|evano)|(sta|stanno) scrivendo|scritt[oaie]|writ(e|es|ten)|wrote|writing (about|of)|(people|customers|buyers|users|others|they|(any|some|every)(one|body)) writing)\b/
/** What is written on a thing or on its page, when it is not what the writing is about: "about the price" is about it. */
const WORDS_ON_IT = /(?<!\b(su[il]|sull[ae]) )\b(nom[ei]|inizial[ei]|test[oi]|(?<!\b(due|quattro|qualche|quali|belle|buone) )parol[ae]|fras[ei]|dat[ae]|dedic(a|he)|letter[ae]|numer[oi]|logo|(?<=\b(una|la|le|che|quale|qualche|delle) )scritt[ae]|prezz[oi]|misur[ae]|descrizion[ei]|istruzion[ei]|names?|initials?|texts?|(?<!\b(few|nice|kind|good|bad) )words?|dates?|dedications?|letters?|numbers?|prices?|sizes?|descriptions?|instructions?)\b/u
/** Writing that is not about the project: on it, its page, to somebody, or what its owner does. "Can you write my name on it?", "a vase for who writes". */
const WRITING =
  /((?<!\p{L}|\bsi )è|\btrov\p{L}+|\bsta(nno)?) scritt[oaie]\b(?! (di|de\p{L}*|finora|riguardo|a proposito|in merito)\b)|\b(is|was)(n['’]t)? (it|that|this) written\b|\b(written|writing) (\w+ )?(anywhere|somewhere|down|on)? ?(how (many|often)|whether|who)\b|\b(sia|siano|foss(e|ero)|sarà|venga|venisse|sarebbe) scritt|\b(mi|ti|ci|vi) (ha|hanno) scritt|\b(my|our|mi[ao]|nostr[ao]) \p{L}+ (writes?|wrote|has written|scrive|sta scrivendo|ha scritto)\b|\bscriv(e|ono) (il|lo|la(?! gente)|un[oa]?(?! (client|utent|acquirent|compratr|person))|con|a(?! proposito)|al(?! riguardo)|in(?! (gener|giro|merito)))\b|\b(per|di|da) chi scriv|(?<=\p{L},? )(?<!\b(quello|quel|cos[ae]|ciò|quanto|dic[ei]|dirmi|sapere|sai) )che scriv(e|ono)\b(?! (la gente|le persone|gli|i|di|de\p{L}*) )|\bscritt[oaie] da (me|te|noi|voi)\b|\bcon scritt|\bscritt[oaie] (sopra|sotto|dentro|dietro)\b|\bdov(e |['’])(è|sta) scritt|\bwhere(['’]s| is| are| was)( (it|that|this))? written|\b(ho|hai|abbiamo|avete|può essere|possono essere) scritt|\b(can|could|may|might|to|i|i['’]ve|you|we) (\p{L}+ )?(writ(e|ten)|wrote)\b|\b(writ(e|es|ing|ten)|wrote)( (any|some)thing)? (on(?! .*\bpage\b)|to|with|inside|under|behind|in(?! general))\b|\bwho writes?\b(?!.* about\b)/u
/** Whether what others think of a project is asked. The project's name is looked for apart, so the order of the words does not count. */
const REVIEWS = {
  test(question: string) {
    if (OPINIONS.test(question) || SAID.test(question)) return true
    if (!WRITTEN.test(question) || WRITING.test(question)) return false
    // Cut where its subject begins, and not looked back for from each word: a long question would take too long.
    const [unnamed = ''] = question.split(/\babout\b/)
    const verb = unnamed.search(/\bscri/)
    const subject = verb < 0 ? -1 : unnamed.slice(verb).search(/ (di|de[il]|dell[ae]|dell['’])(?!\p{L})/u)
    return !WORDS_ON_IT.test(subject < 0 ? unnamed : unnamed.slice(0, verb + subject))
  },
}

/** What was bought, by anyone: "ha già comprato", "comprano", "è stato acquistato", "bought". */
const BOUGHT =
  /\b((ha|hanno|viene|vengono) (\p{L}+ )?)?((già|anche|poi|stat[oaie]) )*(comprat|acquistat|ordinat)[oaie]\b|\b(compr|acquist|ordin)ano\b|\b((already|also|just|usually|often) )?(bought|purchased|ordered)\b/gu
/** What the person asking bought or paid, whoever else the question names: "ho comprato", "did I buy", "my". */
const ONESELF =
  /\b(ho|abbiamo|avevo|avevamo)( \p{L}+){0,3} (comprat|acquistat|ordinat|pagat|spes)|\b(mi sono|ci siamo) (comprat|ordinat)|\b(mio|mia|miei|mie|my|our)\b|\b(i|we)(( have| had|['’](ve|d))( \p{L}+){0,2}| \p{L}+)? (buy|bought|order|ordered|purchased?|pay|paid|spend|spent|make|made|placed?)\b/u
/** An order, the thing: it is of the person asking even beside what was bought. */
const AN_ORDER = /\bordin[ei]\b|\b(the|an|this|that|your|last|latest|which|what) orders?\b|\border(s|ed)? \d/
/** Other people, wherever the question names them: "gli altri cosa comprano?", "cosa hanno comprato?", "what do people usually buy?". */
const OTHERS =
  /\b(altri(?! (progett|ordin|acquist))|altre persone|le altre(?! )|gente|persone|client[ei]|utenti|tutti(?! (i|gli|quelli)\b)|qualcuno|nessuno|(qualcun|nessun) altro|chi (altro |altri )?(lo |la |l['’])?(ha (\p{L}+ )?(comprat|acquistat|ordinat|pres|scelt)[oaie]|compra|acquista|ordina|prende|sceglie)|da chi|by ((so|quite|very|too|not) )?(many|lots|most(?= people| customers| buyers|[?.!]|$)|several|a lot|a few|few|plenty)(?! (days?|hours?|minutes?|weeks?|months?|years?|times?))|da (molt|tant|poch|parecch)[ieh]+(?! (giorn|settiman|mes|temp|or[ae]|ann|minut|second|istant|attim))|(many|few|lots|several) (have |has )?(already |ever |really |also )?(bought|buy|purchased?|ordered)(?= (it|the|this|that|a|an|these|those|one|them)|[?.!]|$)|others|people|(any|some|every|no)(one|body)|customers?|buyers|users|shoppers|who(['’]s|['’]ve)?( \p{L}+){0,2} (buys?|bought|orders?|ordered|purchased?))\b|\bhanno (\p{L}+ )?(comprat|acquistat|ordinat)|\b(compr|acquist|ordin)ano\b/u
/** The purchases or the orders of others, said with the noun: "quali acquisti hanno fatto gli altri?", "what orders do people place?". */
/** Who buys, when it is not who asks. Never after a preposition, which makes them no subject: "gli ordini fatti con gli altri". Never before a noun: "gli altri ordini", "altri sconti". */
const OTHER_BUYERS =
  "(?<!\\b(con|per|a|da|di|tra|fra|gli) )((gli )?altri( client\\p{L}+| utent\\p{L}+)?(?= ?[?!.,;]| ?$| (con|insieme|assieme|oltre|dopo|per|che|quali|quanti|hanno|fanno|ha|fa|di solito|di norma|in genere|normalmente|spesso|anche|poi|già|quando)\\b)|(le )?altre persone|la gente|le persone|qualcun altro|quelli che|(i )?clienti|(gli )?utenti)(?!\\p{L})"
/** What may stand between the purchase, the verb and who buys: "con il vaso", "di solito", "with the vase". */
const OFTEN = '( (di solito|di norma|in genere|normalmente|spesso|anche|poi|già|usually|often|also|normally))?'
const BESIDES = `${OFTEN}( (con|insieme|assieme|oltre|dopo|per|with|alongside|besides|after|for)( [\\p{L}'’]+){1,5}?)?${OFTEN}`
const THEIR_PURCHASES = new RegExp(
  [
    `(?<!\\p{L})(acquist[oi]|ordin[ei])(?=${BESIDES} (che )?(hanno (\\p{L}+ )?(fatto|effettuato)|fanno|ha fatto|fa)${BESIDES} ${OTHER_BUYERS}|${BESIDES} (che )?${OTHER_BUYERS}${BESIDES} (hanno|fanno|ha|fa)\\b| (che )?(fa|fanno|ha fatto|hanno fatto)${BESIDES} (tutti gli altri|chi)(?!\\p{L})| ((sono|vengono) )?(stati )?(fatti )?(della gente|delle (altre )?persone|dei clienti|dalla gente|dalle (altre )?persone|dai clienti)(?!\\p{L})| ((sono|vengono) )?(stati )?(fatti )?(degli |di |d['’]|dagli |da )altri( client\\p{L}+| utent\\p{L}+)?(?= (con|insieme|per|che|su|sul|sulla)\\b|[?!.,;]|$))`,
    `(?<=${OTHER_BUYERS}${BESIDES} (quali|che|quanti) )(acquist[oi]|ordin[ei])(?=${BESIDES} (ha|hanno|fa|fanno)\\b)`,
    `\\b(purchases|orders)(?=${BESIDES} (that )?((did|do|does|have|has) )?(the )?(others|(those|ones) who|(other )?(people|customers|buyers)|everyone|everybody|(any|some)(one|body) else)\\b| ((were|are|have been) )?(made |placed )?(by|of) (the )?(others|(other )?(people|customers|buyers))\\b)`,
  ].join('|'),
  'u',
)
/** Whom one asks about a purchase of one's own, not who bought: "qualcuno mi sa dire dov'è…", "posso parlare con qualcuno?". */
const SERVICE = new RegExp(
  [
    /\b(servizio|assistenza) clienti\b|\bcustomer (service|support|care)\b/u,
    /\b(sono|come)( un[ao]?)?( vostr[oa])? cliente\b|\b(i['’]?m|i am|as) an? (\p{L}+ )?customer\b/u,
    /\b(qualcuno|nessuno)( di voi| qui| che)* ((mi|ci)|(lo )?(sa|saprebbe|può|potrebbe|riesce|controll\p{L}+|verific\p{L}+|conferm\p{L}+|spieg\p{L}+))(?!\p{L})|\bmi sa dire qualcuno\b|(?<!\p{L})c['’]è (qualcuno|nessuno)( qui)?(?=[?!.]|, (?![^?!.]*\b(che|ad?) (ha|hanno|abbia|abbiano|aver)\b))/u,
    /\b((parl|scriv|rivolg|chied|chatt|telefon)\p{L}* (\p{L}+ ){0,4}(con|a|ad)|in contatto con|(contatt|chiam|sentir)\p{L}*) (qualcuno|nessuno)\b(?! ha )(?![^?!.]*\bche ((di recente|da (poco|tempo)|in passato|(l['’]altr\p{L}+|lo scorso|la scorsa|questo|questa) ?\p{L}+|\p{L}+) )?(l['’])?(ha|hanno|abbia|abbiano|compra|possiede)\b)(?![^?!.]*\bse ((di recente|da (poco|tempo)|in passato|(l['’]altr\p{L}+|lo scorso|la scorsa|questo|questa) ?\p{L}+|\p{L}+) )?(l['’])?(ha|hanno|abbia|abbiano) (\p{L}+ )?(comprat|acquistat|ordinat|pres[oaie]\b))|\bqualcuno ((con|a) cui (\p{L}+ )?(parl|scriv|rivolg|chied|chatt|telefon)|da (contatt|chiam|sentir))\p{L}*(?![^?!.]*\bche ((di recente|da (poco|tempo)|in passato|(l['’]altr\p{L}+|lo scorso|la scorsa|questo|questa) ?\p{L}+|\p{L}+) )?(l['’])?(ha|hanno|abbia|abbiano|compra|possiede)\b)(?![^?!.]*\bse ((di recente|da (poco|tempo)|in passato|(l['’]altr\p{L}+|lo scorso|la scorsa|questo|questa) ?\p{L}+|\p{L}+) )?(l['’])?(ha|hanno|abbia|abbiano) (\p{L}+ )?(comprat|acquistat|ordinat|pres[oaie]\b))/u,
    /\b(talk|speak|write|complain|turn|reach|contact|call|ask|chat|get in touch)( out| \p{L}+ly)?( about (it|this|that|(the|my|an?|this|that) \p{L}+( \p{L}+)?))?( to| with)? (any|some)(one|body)\b(?![^?!.]*\b(if|whether) (they|he|she|anyone|someone)(['’]ve)? (\p{L}+ )?(has|have|had|bought|owns?|ordered|purchased|got)\b)(?![^?!.]*\b(who|that)(['’](s|ve))? ((in the past|not long ago|(last|this) \p{L}+|\p{L}+) )?(has|have|had|bought|buys?|owns?|ordered|purchased|got|made|printed)\b)|\b(any|some)(one|body) (that |who )?(i|we) (can|could|may) (talk|speak|write|complain|turn|reach|contact|call|ask|chat|get in touch)\b|\b(any|some)(one|body) to (talk|speak|write|complain|turn|reach|contact|call|ask|chat|get in touch)\b(?![^?!.]*\b(if|whether) (they|he|she|anyone|someone)(['’]ve)? (\p{L}+ )?(has|have|had|bought|owns?|ordered|purchased|got)\b)(?![^?!.]*\b(who|that)(['’](s|ve))? ((in the past|not long ago|(last|this) \p{L}+|\p{L}+) )?(has|have|had|bought|buys?|owns?|ordered|purchased|got|made|printed)\b)/u,
    /\b(any|some|no)(one|body)( please| here| there)? (tell|help|say|show|explain|confirm|check|see|look|know|sent|told|answered|replied)\b|\b(any|some)(one|body) (call|contact|phone|write|reply|speak|talk)( back)?( to)? me\b|\b(any|some)(one|body) there\b/u,
  ]
    .map(({ source }) => source)
    .join('|'),
  'gu',
)
/** What others paid: "quanto hanno pagato gli altri?", "how much did people pay?". Said of a project alone, "è stato pagato?", it is of who asks. */
const PEOPLE = /(tutti |tutte )?(gli |le |la )?(altri clienti|altri|altre persone|gente|persone|clienti|qualcun altro)/
const PAID_BY_OTHERS = new RegExp(
  [
    `\\b(ha|hanno) (\\p{L}+ )?(pagato|speso) (\\p{L}+['’]? ){0,3}(${PEOPLE.source})\\b`,
    `\\b(${PEOPLE.source}|qualcuno) (\\p{L}+ )?(ha|hanno) (\\p{L}+ )?(pagato|speso)\\b`,
    `\\bpagat[oaie] da(gli|lle|lla|i)? (${PEOPLE.source})\\b`,
    // "How do people pay?" is about paying here: only what they paid, or how much they pay, is of others.
    '\\b(others|(other )?(people|customers|buyers)|everyone|everybody|(any|some)(one|body) else)( have| has| usually| already)* (paid|spent)\\b',
    '\\b(what|how much|why) did (the )?(others|(other )?(people|customers|buyers)) (usually )?(pay|spend)\\b(?! with)',
    '\\bhow much (do|does|did) (the )?(others|other (people|customers|buyers)|(\\p{L}+ )?(people|customers|buyers)|everyone|everybody|(any|some)(one|body) else)( usually)? (pay|spend)\\b(?!.*\\b(ship|deliver|post(age|al)|fees?|checkout|paypal|card|cash|vat|tax))',
  ].join('|'),
  'u',
)
const PAID = /\b(ha |hanno |stat[oaie] )?(pagat[oaie]|speso)\b|\b(paid|spent|pay|spend)\b/g
/** What is bought in general, by nobody in particular: "cosa si compra con il vaso?", "what's usually bought with the vase?", "il più comprato". */
const IN_GENERAL =
  /\bdi solito\b|\bspesso\b|\bquante volte\b|\bhow many times\b|\bhow often\b|\binsieme\b|\b(viene|vengono) (\p{L}+ )?(comprat|acquistat|ordinat)|\b(cosa|cos['’]altro|che|quale|quali)\b.*\b(comprat|acquistat|ordinat)[oaie] con (il|lo|la|i|gli|le|un|una|l['’])|\bsi (compra|acquista|ordina)\b.*\bcon (il|lo|la|un|una|l['’])(?! ?carta)|\bcon (il|lo|la|un|una|l['’])(?! ?carta).*\bsi (compra|acquista|ordina)\b|\bpi[uù] (comprat|acquistat|ordinat)|\bordinat[ie] (per|dal)\b|\busually\b|\boften\b|\btogether\b|\b(what|which)\b.*\b(bought|purchased|ordered) with (the|a|an)\b|\bmost (often )?(bought|purchased|ordered)\b|\b(bought|purchased|ordered) (a lot|much|(so |very )?many times|several times)\b|\bordered by\b/u
/** The purchase of a day, its price, a parcel on its way: of the person asking, even with "insieme" or "with the" beside it. */
const UNSAID = /\ba che punto\b|\bche fine\b|\bwhat happened\b|\bdov['’]|\barriv|\bspedi|\bconsegn|\bieri\b|\bscors[oa]\b|\bcost(at|av)[oaie]\b|\bcost\b|\bprezzo aveva\b|\bstato d|\bpartit[oaie]\b|\bscont|\bwhere\b|\bhow much\b|\bstatus\b|\bdiscount|\bdeliver|\bship|\byesterday\b|\blast (week|month)\b/
/** "Cosa compra la gente?", "what do people buy?": the same words also ask the assistant to buy. */
const BUYS = /\b(si )?(compra|acquista|ordina)\b|\b(buys?|buying|orders?|purchases?)\b/g
const WHAT = /\b(cosa|cos['’]altro|che|quale|quali|altro|what|which)\b/
/** "Did anyone else buy the vase?", "how much do people pay for it?": asked of what others do, not to the assistant. */
const DO_OTHERS = /(?<!\bhow )\b(did|do|does|has|have) (?!i\b|we\b|you\b).*\b(buy|order|purchase)\b/
/** What others bought is what the question is after: "quante volte è stato comprato?", "è stato comprato da molti?", "did anyone buy it?". Not "costs how much, the vase people bought?". */
const HOW_MANY = /\bquant[eio] (volte|persone|client[ei]|altri)\b|\bquanti hanno (\p{L}+ )?(comprat|acquistat|ordinat)|\bhow many\b|\bhow often\b|\bhow much (did|do|have)\b|(?<!\p{L})(è|sono) (già )?stat[oaie] (già )?(comprat|acquistat|ordinat)[oaie] da\b|^(did|do|does|has|have|was|were|is|are) (?!i\b|we\b|you\b)|^(qualcuno|nessuno|qualcun altro|altri|gli altri) (ha|hanno|lo|la|l['’])/u
/** What one can buy, needs or gets: "what can people buy here?", "what to buy for people who love chess?". Not "can you tell me what people buy?". */
const MAY = /\bpuò(?!\p{L})|\b(possono|should|may|(can|could)(?! you\b)|would you|riceve|succede|happens|needs?|(?<!\b(like|love|tend) )to (buy|order))\b/u
/** "Compra quello che comprano gli altri", "can you buy…": asked of the assistant. */
const DO_BUY = /^((puoi|mi|please|can you|could you) )*(compra|acquista|ordina|buy|order)/

/** Who buys has many names, and the patterns here know one for each. */
const oneNameForBuyers = (question: string) =>
  question
    .replace(/(?<!\p{L})(?:la (?:maggior|gran) parte|la maggioranza) (?:delle persone|della gente|dei clienti|degli (?:utenti|altri|acquirenti))(?!\p{L})/gu, 'la gente')
    .replace(/(?<!\p{L})(?:molte|tante) persone(?!\p{L})/gu, 'la gente')
    .replace(/(?<!\p{L})(acquisti|ordini|purchases|orders) (?:(?:più |most )?(?:frequent|comun|abitual|usual|tipic|typical|solit|divers|common|popular)\p{L}*)(?= (?:fa|ha|d|of|by|made|placed))/gu, '$1')
    .replace(/(?<!\p{L})(?:(?:più |most )?(?:frequent|common|usual|typical|popular)) (purchases|orders)(?!\p{L})/gu, '$1')
    .replace(/(?<!\p{L})(de|da|a|)gli (?=acquirenti(?!\p{L}))/gu, '$1i ')
    .replace(/(?<!\p{L})(?:acquirent|comprator)(?=[ei](?!\p{L}))/gu, 'client')
    .replace(/(?<!\p{L})(?:tutti )?(?:coloro|quelle persone|le persone|persone|i clienti|clienti|gli utenti) (?:che|i quali|le quali)(?= (?:(?:lo|la|li|le) |l['’])?(?:hanno|compra|acquista|ordina|prendono))/gu, 'quelli che')
    .replace(/\b(?:shoppers|purchasers)\b/g, 'customers')
    .replace(/\b(?:those|the ones|people|customers|buyers) (?:who|that)(?= (?:have |also |already )*(?:buy|bought|order|purchase))/g, 'those who')

const SOMEONE = '(?:(?<!\\p{L})(?:qualcuno|nessuno|(?:qualcun|nessun) altro)(?!\\p{L})|\\b(?:some|any|no) ?(?:one|body)\\b)'
const A_PURCHASE = /comprat|acquistat|ordinat|(?<!\p{L})(pres[oaie]|acquist[oi]|ordin[ei])(?!\p{L})|\b(bought|purchased?|purchases|ordered|orders?)\b/u
const SOMEONE_BUYS = (() => {
  const italian = "(?:(?:ha|hanno|abbia|abbiano|aveva|avevano|avrà|avesse) (?:\\p{L}+ ){0,2}(?:comprat|acquistat|ordinat|pres[oaie](?!\\p{L}))|(?<!\\p{L})(?:compr|acquist|ordin)(?:a|i|ava|erà|erebbe)(?!\\p{L}))"
  const english = '(?:has|have|had|ever|already|really|actually|recently|else|here|there|who|that|if|whether|they|did|do|does|would|will|(?:in|from|at|on|of) (?:the|this|my|our)|(?!(?:the|an?|my|our|me|us|i|we|this|these|those|about|and|but|help\\p{L}*)\\b)[\\p{L}-]+) ){0,6}(?:bought|buys?|ordered|orders?|purchased?|purchases)\\b'
  return new RegExp(
    `${SOMEONE}[^.;:?!]{0,60}?(?<![\\p{L}'’])(?:l['’])?${italian}|${italian}\\p{L}*(?: [\\p{L}'’]+){0,5}? ${SOMEONE}|${SOMEONE}(?:,[^,.;:?!]{0,40},)? (?:${english}|(?:comprat|acquistat|ordinat)[oaie](?: \\p{L}+)?,? da ${SOMEONE}|\\b(?:bought|ordered|purchased)(?: \\p{L}+)?,? by ${SOMEONE}`,
    'u',
  )
})()
/**
 * "Il vaso comprato ieri è rotto, mi può aiutare qualcuno?": someone is in the question, and so is a purchase, but it is not theirs. Listing what
 * one asks of them would never end, so they count as others only when they are the ones who buy.
 */
const withoutHelpers = (question: string) => (A_PURCHASE.test(question) && !SOMEONE_BUYS.test(question) ? question.replace(new RegExp(SOMEONE, 'gu'), '') : question)

/**
 * The question without what others bought: what is left is about the project they bought. Only the person asking has orders
 * here, and what was bought is theirs unless the question names others or asks what is bought in general.
 */
function withoutOthersBuying(question: string) {
  const theirs = question.replace(THEIR_PURCHASES, '')
  const others = theirs !== question || OTHERS.test(withoutHelpers(question.replace(SERVICE, '')))
  if (ONESELF.test(question) || AN_ORDER.test(theirs) || (!others && !PAID_BY_OTHERS.test(question) && (!IN_GENERAL.test(question) || UNSAID.test(question)))) return question
  const usually = (WHAT.test(question) || DO_OTHERS.test(question)) && !MAY.test(question) && !DO_BUY.test(question)
  const left = theirs.replace(BOUGHT, '').replace(usually ? BUYS : '', '').replace(PAID_BY_OTHERS.test(question) ? PAID : '', '')
  // "What does who bought it think?" stays a question about what people think.
  return left === question ? question : left.replace(/\b(chi|qualcuno|nessuno)\b/g, 'la gente').replace(/\b(those who|those|who)\b/g, 'people')
}

/** The words a reply may have beside the name of a project: the rest of its name, a time limit, a few small ones. */
const BESIDE = new Set(
  `spirale spiral sedici denti sixteen tooth ribbed coste zigrinata knurled esagonale hexagonal pen holder da scrivania desk degli scacchi top spinning
  a al allo alla all ai agli alle il lo la l i gli le un uno una del della dei di the to an my mio mia
  ok sì si yes magari forse direi maybe grazie per favore thanks thank you please ma non but not e o and or come like quello quella one
  in meno più piu oltre almeno minimo su quarto quarti d quarter quarters of a more over at least longer entro massimo max min minuti minutes ora ore h hour hours half mezz mezza mezzo under less than within
  sotto below up fino no che euro euros cent cents centesimi economico economica cheaper costi ${Object.keys(COUNTS).join(' ')}`.split(/\s+/),
)
/** The name of a project and little else, as the reply to "Similar to which design?". Anything more is another question. */
const isName = (reply: string) =>
  NAMED.some(([words]) => words.test(reply)) && (reply.match(/[\p{L}\d]+/gu) ?? []).every((word) => BESIDE.has(word) || /^\d+h?$/.test(word) || NAMED.some(([words]) => words.test(word)))

/** The assistant's own question about a number without a unit, in either language. */
const EUROS_OR_HOURS = /^(Intendi|Do you mean) .+ (di stampa|of printing)\?$/
const REPLY_WORDS = new Set(
  `euro euros eur cent cents centesimi prezzo price soldi money costo cost spesa spendere ora ore hour hours h tempo time minuto minuti minute minutes min mezz un una uno an one half a mezza mezzo quarto quarter
  intendo intendevo dico dicevo parlo parlavo volevo voglio vorrei dire direi sono era è it i m mean meant want say in di del of the il le lo l gli per stampa printing print quello quella that
  primo prima first secondo seconda second entrambi entrambe both tutti due ovviamente certo sure
  grazie favore please thanks thank you sì si yes ok certo non no not ma but scusa sorry e and o or sotto under below al ai massimo max at most up to meno less than fino solo only circa about ${Object.keys(COUNTS).join(' ')}`.split(/\s+/),
)
const MONEY = /€|\b(?:euros?|eur|cent|cents|centesimi|prezzo|price|soldi|money|costo?|spesa|spendere|prim[oa]|first|entramb[ei]|both)\b/
const HOURS_OR_MINUTES = /\b(?:or[ae]|hours?|tempo|time|second[oa]?|entramb[ei]|both)\b|\b\d*h\b|(\bminut[oi]|\bminutes?\b|\bmin\b)/
/** The question with what the reply says its number is: "euro", "3 ore", "al massimo 2 euro". Undefined when the reply is another question. */
function withUnit(question: string, reply: string) {
  const bare = bareLimit(question)
  if (!bare || !(reply.match(/[\p{L}\d]+/gu) ?? []).every((word) => REPLY_WORDS.has(word) || /^\d+h?$/.test(word))) return undefined
  // "Not hours, euros": what is refused goes first. "3 euro o 3 ore" is no answer: the question is asked again.
  const said = reply.replace(/€ ?(\d+(?:[.,]\d+)?)/g, '$1 euro').replace(/\b(?:non|no|not)(?: (?:in|le|gli|di|the|of|sono|è))* (?:euros?|or[ae]|hours?|minut\p{L}+|prezzo|price|tempo|time)\b/gu, '')
  const money = MONEY.test(said)
  const hours = HOURS_OR_MINUTES.exec(said)
  if (!money && !hours) return undefined
  if (money && hours && / (?:o|or) /.test(said)) return question
  const [before, after] = [question.slice(0, bare.at), question.slice(bare.end)]
  const [time] = times(said)
  const itsTime = hours && (time ? said.slice(time.at, time.end) : withItsUnit(bare, hours[1] ? 'minuti' : 'ore'))
  if (!money) return `${before}${itsTime}${after}`
  const andTime = itsTime ? `, in meno di ${itsTime}` : ''
  // "Al massimo 3 euro" says how it is meant: not as in "sotto i 3".
  if (spending(said).limit) return `${before}${after}, ${itsTime ? said.replace(itsTime, '') : said}${andTime}`
  const [amount] = [...said.matchAll(AMOUNT)]
  return `${before}${amount?.[0] ?? withItsUnit(bare, 'euro')}${after}${andTime}`
}

/** The words of what goes on with a list of similar projects: "e più economico?", "ma che costi meno di 3 euro", "and in under 3 hours?". */
const GOING_ON = new Set([...BESIDE, ...REPLY_WORDS, ...'cheap less expensive pricey caro cara cari care costoso costosa costosi economici economiche conveniente convenienti costa costano costino spenda spendendo qualcosa qualcuno something anything any ones are there is ce ne ci hai hanno n s c cè altro altri more tra fra questi these them loro stampi stampa stampino si prints takes take do you have got i need want would like can could show find see me mi ne avete avresti avreste cerco cercavo serve mostrami mostri mostrarmi trovami fammi vedere proponimi consigliami puoi potresti some instead invece'.split(' ')])
/** "Hai qualcosa sotto i 3 euro?" begins again, with the whole catalogue: unless it says it goes on, "e hai qualcosa…", or asks for less than something, "qualcosa di più economico?". */
const BEGINS = /\b(?:qualcosa|something|anything|any|hai|avete|c['’]è|there|have|show|find|cerco|vorrei|mostr\p{L}*|trov\p{L}*|fammi)(?!\p{L})/u
const LESS_THAN_THAT = /\bpi[uù] (?:economic|convenient)|\bmeno (?:car[oaie]|costos)|\bcost\p{L}* meno\b(?! di)|\bcheaper\b(?! than)|\bless (?:expensive|pricey|costly)/u
/** It names no project, begins no other search and says nothing else. */
const goesOn = (last: string) =>
  (/^(?:e|ed|ma|and|but)\b/.test(last) || LESS_THAN_THAT.test(last) || !BEGINS.test(last)) && namedIn(last).length === 0 && (last.match(/[\p{L}\d]+/gu) ?? []).every((word) => GOING_ON.has(word) || /^\d+h?$/.test(word)) && Boolean(spending(last).cheaper || spending(last).limit || bareLimit(last) || printTime(last))

/** Whether the question is about orders already placed, and not about placing one. */
const aboutOrders = (question: string) =>
  !AHEAD.test(question) &&
  (PAST.test(question) || (ORDERS.test(question) && (orderNumber(question) !== undefined || TELL.test(question) || !BUY.test(question))))

/** How many replies in a row are read back to the question they go on with. */
const MOST_REPLIES = 10

export function answer({ messages, lastUserMessage, toolResults }: MockModelRequest): MockModelResponse {
  const locale: Locale = messages.findLast(({ text }) => /"locale":\s*"(it|en)"/.test(text))?.text.match(/"locale":\s*"(it|en)"/)?.[1] === 'en' ? 'en' : 'it'
  const t = TEXT[locale]
  const asked = messages.findLastIndex(({ role }) => role === 'user')
  // One space at most, and no more than the box takes: the patterns read a question, not a book.
  const plain = (text = '') => minutesInDigits(oneNameForBuyers(text.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 500)))
  // Every message comes with one that only says the language of the page.
  const said = messages.flatMap(({ role, text }, at) => (role === 'user' && !/"locale":/.test(text) ? [at] : []))
  /** The last message, and the question it goes on with when it is the reply to one of the assistant's: with the time or the price that one named. */
  const read = (back = 0): { last: string; asWritten: string; /** The messages in it, the latest first. */ each: string[] } => {
    const at = said.at(-1 - back)
    const last = plain(back === 0 ? lastUserMessage ?? '' : messages[at ?? 0]?.text)
    const reply = messages.slice(0, at).findLast(({ role }) => role === 'assistant')?.text ?? ''
    if (back < MOST_REPLIES && said.length > back + 1) {
      const which = reply.includes(t.similarToWhich) && isName(last)
      const unit = EUROS_OR_HOURS.test(reply)
      const more = goesOn(last)
      if (!which && !unit && !more) return { last, asWritten: last, each: [last] }
      const before = read(back + 1)
      const together = { last, asWritten: `${before.asWritten}, ${last}`, each: [last, ...before.each] }
      if (which) return together
      if (unit) {
        // The number may be in the reply to "Similar to which design?", which ends the question.
        const inLast = withUnit(before.last, last)
        if (inLast) return { last: inLast, asWritten: `${before.asWritten.slice(0, -before.last.length)}${inLast}`, each: [inLast, ...before.each.slice(1)] }
        const asWritten = withUnit(before.asWritten, last)
        if (asWritten) return { last: before.last, asWritten, each: before.each }
      }
      if (more && similarAsked(withoutOthersBuying(before.asWritten))) return together
    }
    return { last, asWritten: last, each: [last] }
  }
  const { last, asWritten, each } = read()
  const question = withoutOthersBuying(asWritten)
  const whatTheyBought = question !== asWritten && [WHAT, HOW_MANY, PAID_BY_OTHERS, THEIR_PURCHASES].some((asks) => asks.test(asWritten)) && !REVIEWS.test(question)
  // Tool results of earlier questions are still in the conversation: only those after the last question count.
  const result = messages.slice(asked + 1).some(({ role }) => role === 'tool') ? toolResults.at(-1) : undefined

  const named = wantedOf(question, namedIn(question)).map(({ id }) => id)
  const time = printTime(last) ?? printTime(question)
  // Like a project asked for by name: that is the question, even if the project was bought or is to be.
  // The project named in a reply, the latest, is the one, whatever the question before it named: that one may not be on sale.
  const chosen = each.slice(0, -1).map((reply) => similarAsked(`simile ${reply}`)).find(Boolean)
  const inQuestion = similarAsked(question)
  const similar = chosen ? { ...chosen, without: [...chosen.without, ...(inQuestion?.without ?? [])] } : inQuestion
  if (similar) {
    const bare = bareLimit(last) ?? bareLimit(question)
    if (bare && !bare.unit && !spending(last).limit) return { text: t.eurosOrHours(bare) }
    // Twice: "che costi meno di 3 e si stampi in meno di 2".
    const settle = (text: string, again = true): string => {
      const limit = bareLimit(text)
      const settled = limit?.unit ? `${text.slice(0, limit.at)}${withItsUnit(limit, limit.unit)}${text.slice(limit.end)}` : text
      return again && settled !== text ? settle(settled, false) : settled
    }
    // What was said last goes before what was said earlier.
    const inTurn = [...each, question].map((text) => settle(text))
    const printing = inTurn.map(printTime).find(Boolean)
    const spent: Spending = Object.assign({}, ...inTurn.map(spending).toReversed())
    if (result?.name === 'show_project') return { text: t.howToGet }
    if (!result) return { toolCalls: [{ name: 'find_projects', input: { locale, ...within(printing), ...affordable(spent), likeId: similar.likeId } }] }
    const found = result.output as { projects: PlainProject[]; notOnSale?: true }
    if (found.notOnSale) return { text: t.similarToWhich }
    const projects = found.projects.filter(({ id }) => !similar.without.includes(id))
    if (projects.length === 0 && (spent.cheaper || spent.limit)) return { text: t.noneSimilarFor(spent, printing) }
    if (projects.length === 0) return { text: printing ? t.noneSimilarWithin(printing) : t.noneSimilar }
    return { text: t.similar(projects.map(({ name }) => name), spent), toolCalls: projects.map(({ id }) => ({ name: 'show_project', input: { locale, id } })) }
  }

  if (aboutOrders(question)) {
    const number = orderNumber(question)
    if (!result) return { toolCalls: [{ name: 'read_orders', input: { locale, number } }] }
    const { signedIn, orders } = result.output as { signedIn: boolean; orders: PlainOrder[] }
    if (!signedIn) return { text: t.signIn }
    const [order] = orders
    if (!order) return { text: number ? t.notFound(number) : t.noOrders }
    const list = new Intl.ListFormat(locale).format(order.projects.map(({ copies, name }) => t.copies(copies, name)))
    return { text: [`${t.order(order, number === undefined)} ${t.contents(list)}`, t.open(order.number, order.path)].join('\n\n') }
  }

  if (BUY.test(question) || (AHEAD.test(question) && ORDERS.test(question))) return { text: t.buy }
  if (named.length === 0 && SIMILAR.test(question)) return { text: t.similarToWhich }

  const wanted = TASTES.filter(([words]) => words.test(question)).flatMap(([, ids]) => ids)
  // A project asked for by name is the answer, whatever else the question says of it.
  const bestRated = named.length === 0 && BEST_RATED.test(question)
  if (result?.name === 'show_project') return { text: t.howToGet }
  if (!result) {
    if (!bestRated && named.length === 0 && wanted.length === 0 && !time) return { text: whatTheyBought ? t.boughtByOthers : t.hello }
    if (bestRated) return { toolCalls: [{ name: 'find_projects', input: { locale, ...within(time), bestRatedFirst: true } }] }
    // Asked for by name, a project is found however long it takes to print: the reply says it.
    return { toolCalls: [{ name: 'find_projects', input: { locale, ...within(named.length > 0 ? undefined : time) } }] }
  }
  const { projects } = result.output as { projects: PlainProject[] }
  const card = ({ id }: PlainProject) => [{ name: 'show_project', input: { locale, id } }]
  if (bestRated && projects[0]) {
    const [best] = projects
    if (!best.rating) return { text: time ? t.noRatingsWithin(time) : t.noRatings }
    return { text: t.best(best, best.rating), toolCalls: card(best) }
  }
  const first = (ids: string[]) => ids.map((id) => projects.find((project) => project.id === id)).find(Boolean)
  const requested = first(named)
  const all = named.flatMap((id) => projects.find((project) => project.id === id) ?? [])
  if (all.length > 1) {
    const each = all.map((project) => [t.aboutMany(project), project.rating && t.rated(project.rating)].filter(Boolean).join(' '))
    return { text: [...each, all.some(({ rating }) => rating) && REVIEWS.test(question) && t.comments, whatTheyBought && t.bought].filter(Boolean).join(' '), toolCalls: all.flatMap(card) }
  }
  const best = requested ?? first(wanted) ?? projects[0]
  if (!best) return { text: t.noneWithin(time ?? { max: 1 }) }
  const text = [requested ? t.about(best) : t.recommend(best), best.rating && t.rated(best.rating), requested && best.rating && REVIEWS.test(question) && t.comments, requested && whatTheyBought && t.bought]
  return { text: text.filter(Boolean).join(' '), toolCalls: card(best) }
}
