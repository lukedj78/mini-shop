import type { MockModelRequest } from 'eve/evals'
import { describe, expect, it } from 'vitest'
import { answer } from '@/agent/lib/program'

/** The request a model gets for one question, before any tool has answered. */
function ask(question: string, locale = 'it') {
  const request: MockModelRequest = {
    messages: [
      { role: 'user', text: JSON.stringify({ locale }).replace(':', ': ') },
      { role: 'user', text: question },
    ],
    userMessages: [question],
    lastUserMessage: question,
    userMessageCount: 1,
    tools: [],
    toolResults: [],
  }
  return answer(request)
}

describe('the assistant’s program', () => {
  it.each([
    ['Cerco qualcosa per la scrivania', undefined],
    ['Che cosa si stampa in meno di un’ora?', 60],
    ['Un regalo pronto in 2 ore', 120],
    ['Qualcosa da stampare in 40 minuti', 40],
  ])('looks in the catalogue for «%s»', (question, maxPrintMinutes) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'it', maxPrintMinutes } }])
  })

  it.each([
    ['Quanto ho speso nell’ultimo ordine?', undefined],
    ['E l’ordine 1002?', 1002],
    ['Che cosa ho comprato?', undefined],
    ['Ho pagato con lo sconto?', undefined],
  ])('reads the orders for «%s»', (question, number) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'read_orders', input: { locale: 'it', number } }])
  })

  it.each(['Compra la trottola', 'Applica il codice MINI15', 'Metti due vasi nel carrello', 'Fammi un ordine', 'Paga'])('only says where to go for «%s»', (question) => {
    const { text, toolCalls } = ask(question)
    expect(toolCalls).toBeUndefined()
    expect(text).toContain('](/cart)')
  })

  it('answers in the language of the page', () => {
    expect(ask('hello', 'en').text).toMatch(/^I can recommend/)
    expect(ask('What did I buy? Show my orders', 'en').toolCalls).toMatchObject([{ input: { locale: 'en' } }])
  })
})
