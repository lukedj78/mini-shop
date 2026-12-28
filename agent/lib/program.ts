import type { MockModelRequest, MockModelResponse } from 'eve/evals'
import type { Locale } from '@/i18n/routing'
import type { PlainOrder, PlainProject } from '@/lib/shop/plain'

// The assistant's fixed answers. It works as a language model would: it reads the question, asks a tool, and writes
// from what the tool returned. It never states a fact of its own about a project or an order.

/** What each kind of person is usually happy with, the best first. Only ids the catalogue returns are ever proposed. */
const TASTES: { words: RegExp; ids: string[] }[] = [
  { words: /bambin|figli|gioc|regal|child|kid|toy|play|gift/, ids: ['trottola', 'razzo-da-scrivania', 'torre-degli-scacchi'] },
  { words: /scrivania|ufficio|penn|studio|desk|office|pen\b|pens\b/, ids: ['portapenne-esagonale', 'razzo-da-scrivania', 'trottola'] },
  { words: /casa|fior|piant|vaso|luce|lampad|home|house|flower|plant|light|lamp/, ids: ['vaso-a-spirale', 'paralume-a-coste'] },
  { words: /ripar|ricambi|pezz|perno|mobil|repair|spare|part\b|parts\b|shaft/, ids: ['manopola-zigrinata', 'ingranaggio-a-sedici-denti'] },
  { words: /piccol|veloc|consigli|suggeri|propon|cerco|stampar|small|quick|fast|recommend|suggest|looking for|print/, ids: ['trottola', 'manopola-zigrinata', 'torre-degli-scacchi'] },
]

const TEXT = {
  it: {
    hello: 'Posso consigliarti un progetto da stampare o dirti dei tuoi ordini. Che cosa cerchi?',
    recommend: ({ name, printMinutes, description }: PlainProject) => `Ti consiglio ${name}: si stampa in ${duration('it', printMinutes)}. ${description}`,
    howToGet: 'Per aggiungere un progetto usa il pulsante nel catalogo: io posso solo consigliare.',
    buy: 'Io posso solo consigliare: non compro e non cambio il carrello. Aggiungi i progetti dal [catalogo](/#progetti), poi trovi il codice sconto e il pagamento nel [carrello](/cart).',
    tooFast: (minutes: number) => `Nessun progetto si stampa in ${duration('it', minutes)} o meno.`,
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
    hello: 'I can recommend a project to print or tell you about your orders. What are you looking for?',
    recommend: ({ name, printMinutes, description }: PlainProject) => `I recommend ${name}: it prints in ${duration('en', printMinutes)}. ${description}`,
    howToGet: 'To add a project, use the button in the catalogue: I can only recommend.',
    buy: 'I can only recommend: I don’t buy and I don’t change the cart. Add projects from the [catalogue](/#progetti), then find the discount code and the payment in the [cart](/cart).',
    tooFast: (minutes: number) => `No project prints in ${duration('en', minutes)} or less.`,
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
  const words = locale === 'it' ? { hour: 'ora', hours: 'ore', minutes: 'minuti', and: ' e ' } : { hour: 'hour', hours: 'hours', minutes: 'minutes', and: ' and ' }
  return [hours > 0 && `${hours} ${hours === 1 ? words.hour : words.hours}`, rest > 0 && `${rest} ${words.minutes}`].filter(Boolean).join(words.and)
}

/** "meno di un'ora", "in 40 minuti", "two hours" is beyond it: digits, or a single hour. */
function timeLimit(question: string) {
  const [, count, unit] = /(\d+)\s*(or[ae]|h\b|hours?|min)/.exec(question) ?? []
  if (count) return Number(count) * (unit === 'min' ? 1 : 60)
  if (/mezz.?ora|half an hour/.test(question)) return 30
  return /un.?ora\b|an hour|one hour/.test(question) ? 60 : undefined
}

const BUY = /compra|acquista\b|aggiung|metti|togli|carrello|sconto|codice|\bpaga(re)?\b|\bbuy\b|\badd\b|\bremove\b|\bcart\b|discount|\bcode\b|\bpay\b|(fai|fammi|place|make).*(ordine|order)/
/** What was already done, whatever else the question names: "how much did I pay with the discount?" */
const PAST = /speso|spent|pagat|\bpaid\b|comprat|acquistat|bought|\bdid i (buy|order|pay|spend)\b/
const ORDERS = /ordin[ei]|\border(s|ed)?\b|acquisti\b|purchase/

export function answer({ messages, lastUserMessage, toolResults }: MockModelRequest): MockModelResponse {
  const locale: Locale = messages.findLast(({ text }) => /"locale":\s*"(it|en)"/.test(text))?.text.match(/"locale":\s*"(it|en)"/)?.[1] === 'en' ? 'en' : 'it'
  const t = TEXT[locale]
  const question = (lastUserMessage ?? '').toLowerCase()
  // Tool results of earlier questions are still in the conversation: only those after the last question count.
  const asked = messages.findLastIndex(({ role }) => role === 'user')
  const result = messages.slice(asked + 1).some(({ role }) => role === 'tool') ? toolResults.at(-1) : undefined

  if (PAST.test(question) || (ORDERS.test(question) && !BUY.test(question))) {
    const number = Number(/\d{3,9}/.exec(question)?.[0]) || undefined
    if (!result) return { toolCalls: [{ name: 'read_orders', input: { locale, number } }] }
    const { signedIn, orders } = result.output as { signedIn: boolean; orders: PlainOrder[] }
    if (!signedIn) return { text: t.signIn }
    const [order] = orders
    if (!order) return { text: number ? t.notFound(number) : t.noOrders }
    const list = new Intl.ListFormat(locale).format(order.projects.map(({ copies, name }) => t.copies(copies, name)))
    return { text: [`${t.order(order, number === undefined)} ${t.contents(list)}`, t.open(order.number, order.path)].join('\n\n') }
  }

  if (BUY.test(question)) return { text: t.buy }

  const limit = timeLimit(question)
  if (result?.name === 'show_project') return { text: t.howToGet }
  if (!result) {
    const about = limit !== undefined || TASTES.some(({ words }) => words.test(question))
    return about ? { toolCalls: [{ name: 'find_projects', input: { locale, maxPrintMinutes: limit } }] } : { text: t.hello }
  }
  const { projects } = result.output as { projects: PlainProject[] }
  const wanted = TASTES.filter(({ words }) => words.test(question)).flatMap(({ ids }) => ids)
  const best = wanted.map((id) => projects.find((project) => project.id === id)).find(Boolean) ?? projects[0]
  if (!best) return { text: t.tooFast(limit ?? 0) }
  return { text: t.recommend(best), toolCalls: [{ name: 'show_project', input: { locale, id: best.id } }] }
}
