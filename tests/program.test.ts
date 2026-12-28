import type { MockModelRequest } from 'eve/evals'
import { describe, expect, it } from 'vitest'
import { answer } from '@/agent/lib/program'
import { openDatabase } from '@/lib/db/open'
import { listProducts } from '@/lib/shop/catalogue'
import { plainProject, type PlainProject } from '@/lib/shop/plain'

const database = openDatabase(':memory:')

/** The request a model gets for one question, before any tool has answered. */
function ask(question: string, locale = 'it', found?: PlainProject[]) {
  const request: MockModelRequest = {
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
  return answer(request)
}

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
  ])('reads the orders for «%s»', (question, number) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'read_orders', input: { locale: 'it', number } }])
  })

  it.each(['Compra la trottola', 'Applica il codice MINI15', 'Metti due vasi nel carrello', 'Fammi un ordine', 'Ordinami una trottola', 'Paga'])('only says where to go for «%s»', (question) => {
    const { text, toolCalls } = ask(question)
    expect(toolCalls).toBeUndefined()
    expect(text).toContain('](/cart)')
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

  it('says when nothing prints that fast', () => {
    expect(ask('Qualcosa da stampare in 1 minuto', 'it', []).text).toBe('Nessun progetto si stampa in 1 minuto o meno.')
  })
})
