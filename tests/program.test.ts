import type { MockModelRequest } from 'eve/evals'
import { describe, expect, it } from 'vitest'
import { answer } from '@/agent/lib/program'
import { openDatabase } from '@/lib/db/open'
import { listProducts } from '@/lib/shop/catalogue'
import { plainProject, type PlainProject } from '@/lib/shop/plain'

const database = openDatabase(':memory:')

/** The request a model gets for one question, before any tool has answered. */
function request(question: string, locale = 'it', found?: PlainProject[]): MockModelRequest {
  return {
    messages: [
      { role: 'user', text: JSON.stringify({ locale }).replace(':', ': ') },
      { role: 'user', text: question },
      ...(found ? [{ role: 'tool' as const, text: '' }] : []),
    ],
    userMessages: [question],
    lastUserMessage: question,
    userMessageCount: 1,
    tools: [],
    toolResults: found ? [{ name: 'find_projects', id: 'call', isError: false, output: { projects: found } }] : [],
  }
}

const ask = (question: string, locale?: string, found?: PlainProject[]) => answer(request(question, locale, found))

describe('the assistant’s program', () => {
  it.each([
    ['Cerco qualcosa per la scrivania', undefined],
    ['Che cosa si stampa in meno di un’ora?', 60],
    ['Un regalo pronto in 2 ore', 120],
    ['Qualcosa da stampare in 40 minuti', 40],
    ['Qualcosa da stampare in 0 minuti', 1],
    ['Quanto costa la trottola?', undefined],
    ['How much is the desk rocket?', undefined],
  ])('looks in the catalogue for «%s»', (question, maxPrintMinutes) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'it', maxPrintMinutes } }])
  })

  it.each([
    ['Quanto ho speso nell’ultimo ordine?', undefined],
    ['E l’ordine 1002?', 1002],
    ['Che cosa ho comprato?', undefined],
    ['Ho pagato con lo sconto?', undefined],
    ['Fammi vedere il mio ultimo ordine', undefined],
    ['Mi fai vedere l’ordine 1001?', 1001],
    ['Qual è il totale dell’ordine 1001, sconto compreso?', 1001],
    ['Che cosa ho ordinato?', undefined],
    ['Quanto ho speso nel 2026?', undefined],
    ['Quanto ho speso per l’ordine 12?', 12],
    ['Dammi i dettagli del mio ultimo acquisto', undefined],
    ['Make me a list of my orders', undefined],
    ['Show me order no. 1001', 1001],
    ['Dimmi dell’ordine n° 1001', 1001],
    ['Dettagli dell’ordine numero: 1001', 1001],
    ['Mostrami di nuovo gli ordini', undefined],
    ['Che sconto è stato applicato all’ordine 1001?', 1001],
    ['What code did I use for order 1001?', 1001],
    ['L’ordine 1001 è confermato?', 1001],
  ])('reads the orders for «%s»', (question, number) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'read_orders', input: { locale: 'it', number } }])
  })

  it.each([
    'Compra la trottola',
    'Applica il codice MINI15',
    'Metti due vasi nel carrello',
    'Fammi un ordine',
    'Ordinami una trottola',
    'Paga',
    'Quali codici sconto posso usare per il prossimo ordine?',
    'Vorrei sapere come si applica il codice sconto al mio ordine',
    'What discount code can I use on my order?',
    'Show me how to pay for my order',
    'Metti nel carrello quello che ho ordinato',
    'Compra di nuovo l’ordine 1001',
  ])('only says where to go for «%s»', (question) => {
    const { text, toolCalls } = ask(question)
    expect(toolCalls).toBeUndefined()
    expect(text).toContain('](/cart)')
  })

  it.each(['I want to order 2 rockets', 'Order 3 knobs'])('takes the number in «%s» for copies, not for an order', (question) => {
    expect(ask(question, 'en').toolCalls?.[0]).not.toMatchObject({ input: { number: expect.any(Number) } })
  })

  it('answers in the language of the page', () => {
    expect(ask('hello', 'en').text).toMatch(/^I can recommend/)
    expect(ask('What did I buy? Show my orders', 'en').toolCalls).toMatchObject([{ input: { locale: 'en' } }])
  })

  it.each([
    ['Cerco un ingranaggio', 'it', 'Ingranaggio a sedici denti costa 1,35 € a copia'],
    ['Avete un paralume?', 'it', 'Paralume a coste costa'],
    ['How much is the desk rocket?', 'en', 'Desk rocket costs'],
    ['Cerco qualcosa per la scrivania', 'it', 'Ti consiglio Portapenne esagonale'],
  ])('answers «%s» with the right project', (question, locale, start) => {
    const projects = listProducts(database, locale as 'it' | 'en').map((product) => plainProject(locale as 'it' | 'en', product))
    expect(ask(question, locale, projects).text?.replace(/\s/g, ' ')).toMatch(new RegExp(`^${start}`))
  })

  it('says design in English, as the rest of the shop does', () => {
    const found = listProducts(database, 'en').map((product) => plainProject('en', product))
    const howToGet = answer({ ...request('Something for a child', 'en', found), toolResults: [{ name: 'show_project', id: 'call', isError: false, output: { project: found[0] } }] })
    expect(howToGet.text).toBe('To add a design, use the button in the catalogue: I can only recommend.')
    expect(ask('hello', 'en').text).toContain('I can recommend a design to print')
    expect(ask('Buy it for me', 'en').text).toContain('Add designs from the [catalogue](/#progetti)')
    expect(ask('Something that prints in 1 minute', 'en', []).text).toBe('No design prints in 1 minute or less.')
  })

  it('says when nothing prints that fast', () => {
    expect(ask('Qualcosa da stampare in 1 minuto', 'it', []).text).toBe('Nessun progetto si stampa in 1 minuto o meno.')
  })
})
