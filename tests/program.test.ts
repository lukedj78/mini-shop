import type { MockModelRequest } from 'eve/evals'
import { describe, expect, it } from 'vitest'
import { answer } from '@/agent/lib/program'
import { openDatabase } from '@/lib/db/open'
import { listProducts, sortProducts } from '@/lib/shop/catalogue'
import { plainProject, type PlainProject } from '@/lib/shop/plain'
import { similarTo } from '@/lib/shop/related'
import type { Score } from '@/lib/shop/reviews'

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

const projects = (locale: 'it' | 'en') => listProducts(database, locale).map((product) => plainProject(locale, product))

const ask = (question: string, locale?: string, found?: PlainProject[]) => answer(request(question, locale, found))

describe('the assistant’s program', () => {
  it.each([
    ['Cerco qualcosa per la scrivania', undefined],
    ['Che cosa si stampa in meno di un’ora?', 60],
    ['Un regalo pronto in 2 ore', 120],
    ['Qualcosa in 2 orette', 120],
    ['Qualcosa da stampare in 40 minuti', 40],
    ['Che cosa si stampa in 3 ore e mezza?', 210],
    ['Che cosa si stampa in un’ora e mezza?', 90],
    ['Un regalo pronto in due ore e mezzo', 150],
    ['Something that prints in an hour and a half', 90],
    ['Something that prints in three and a half hours', 210],
    ['Something that prints in 2 and a half hours', 150],
    ['Qualcosa che si stampa in mezz’ora', 30],
    ['Qualcosa che si stampa in mezza ora', 30],
    ['Something that prints in half an hour', 30],
    ['Che cosa si stampa in 3 ore e 20 minuti?', 200],
    ['Che cosa si stampa in 3h e mezza?', 210],
    ['Che cosa si stampa in 3 h e mezza?', 210],
    ['Che cosa si stampa in 3,5 ore?', 210],
    ['Something that prints in an hour and 30 minutes', 90],
    ['Qualcosa che si stampa in sette ore e mezza', 450],
    ['Qualcosa da stampare in 0 minuti', 1],
    ['Che cosa si stampa in un’ora e un quarto?', 75],
    ['Che cosa si stampa in due ore e tre quarti?', 165],
    ['Che cosa si stampa in tre quarti d’ora?', 45],
    ['Something that prints in an hour and a quarter', 75],
    ['Something that prints in a quarter of an hour', 15],
    ['Che cosa si stampa in non più di 3 ore?', 180],
    ['Something that doesn’t take more than 2 hours', 120],
    ['Quanto costa la trottola?', undefined],
    ['How much is the desk rocket?', undefined],
  ])('looks in the catalogue for «%s»', (question, maxPrintMinutes) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'it', maxPrintMinutes } }])
  })

  it.each([
    ['it', 'Che cosa si stampa in più di 3 ore?', { minPrintMinutes: 181 }],
    ['it', 'Qualcosa oltre le 3 ore', { minPrintMinutes: 181 }],
    ['it', 'Più di mezz’ora', { minPrintMinutes: 31 }],
    ['it', 'Almeno 3 ore di stampa', { minPrintMinutes: 180 }],
    ['it', 'Un progetto da 3 ore o più', { minPrintMinutes: 180 }],
    ['it', 'Più di un’ora ma meno di 3 ore', { minPrintMinutes: 61, maxPrintMinutes: 180 }],
    ['it', 'Il più votato tra quelli da più di 3 ore', { minPrintMinutes: 181, bestRatedFirst: true }],
    ['it', 'Qualcosa di simile al vaso in più di 3 ore', { minPrintMinutes: 181, likeId: 'vaso-a-spirale' }],
    ['en', 'Something like the vase that takes more than 3 hours', { minPrintMinutes: 181, likeId: 'vaso-a-spirale' }],
    ['en', 'Something that takes at least 90 minutes', { minPrintMinutes: 90 }],
    ['it', 'Qualcosa da più di 3 ore che non abbia bisogno di supporti', { minPrintMinutes: 181 }],
    ['en', 'Something over 3 hours that does not need supports', { minPrintMinutes: 181 }],
    ['it', 'Stampe con un tempo superiore alle 3 ore', { minPrintMinutes: 181 }],
    ['it', 'Stampe superiori a 3 ore', { minPrintMinutes: 181 }],
    ['it', 'Non c’è niente sopra le 3 ore?', { minPrintMinutes: 181 }],
    ['it', 'Non c’è qualcosa da più di 3 ore?', { minPrintMinutes: 181 }],
    ['en', 'Do any designs take more than 3 hours?', { minPrintMinutes: 181 }],
    ['it', 'Più di 3 ore non è un problema, cosa stampo?', { minPrintMinutes: 181 }],
    ['it', 'Più di 3 ore non mi spaventano', { minPrintMinutes: 181 }],
    ['en', 'Over 3 hours is not a problem, what can I print?', { minPrintMinutes: 181 }],
    ['en', 'More than 3 hours isn’t a problem', { minPrintMinutes: 181 }],
    ['en', 'Over 3 hours is no problem', { minPrintMinutes: 181 }],
    ['it', 'Progetti di durata superiore ai 180 minuti', { minPrintMinutes: 181 }],
  ])('asks for longer prints, %s: «%s»', (locale, question, input) => {
    expect(ask(question, locale).toolCalls).toEqual([{ name: 'find_projects', input: { locale, ...input } }])
  })

  // The same words, more than so many hours, ask for long prints or refuse them. Compare both lists after every change here.
  it.each([
    'Niente sopra le 3 ore, per favore',
    'Niente che duri più di 2 ore',
    'Nulla che richieda più di un’ora',
    'Mai più di 2 ore',
    'Qualcosa di simile al vaso, niente sopra le 3 ore',
    'I cannot wait more than 2 hours',
    'I dont want to wait more than 2 hours',
    'Nothing over 3 hours please',
    'Nothing longer than an hour',
    'Something like the vase, nothing over 3 hours',
    'Something similar to the vase, but I cannot wait more than 3 hours',
    'It shouldnt take more than 2 hours',
    'Anything that wont take more than an hour',
    'Neanche più di 2 ore',
    'Evita i progetti da più di 3 ore',
    'Escludi quelli da più di 3 ore',
    'Vorrei evitare di aspettare più di un’ora',
    'Avoid anything over 3 hours',
    'Exclude anything over 3 hours',
    'Tranne quelli da più di 3 ore, che cosa consigli?',
    'Più di 3 ore è troppo, cosa mi consigli?',
    'Più di 3 ore è tanto, cosa mi consigli?',
    'Più di 3 ore sono tante',
    'Più di 3 ore è un problema, cosa mi consigli?',
    'Over 3 hours is a problem, what do you suggest?',
    'I don’t want any design to take more than 3 hours',
    'Over 3 hours is a lot, what do you suggest?',
    'Niente di superiore alle 3 ore',
    'Più di 3 ore che non ho, cosa mi consigli?',
    'Over 3 hours that I don’t have, what do you suggest?',
    'More than 3 hours is too long, what do you suggest?',
    'Non ho tempo di aspettare una stampa di più di 3 ore',
    'Non ho voglia di stare ad aspettare per più di 3 ore',
    'I don’t have the time to sit here and wait for more than 2 hours',
    'I’d rather not have something that has to print for more than 2 hours',
    'Un regalo pronto in 3 ore o più veloce',
    'In 2 ore o più rapidamente',
    'In 2 hours or more quickly',
    'Ho più di 3 ore a disposizione, cosa stampo?',
    'Ho almeno 3 ore, che cosa posso stampare?',
    'I have over 3 hours, what can I print?',
    'Qualcosa che si stampa in poco più di un’ora',
    'Che non superi le 3 ore',
    'No more than 2 hours',
    'Non oltre le 2 ore',
    'It can’t take more than 90 minutes',
    'Qualcosa in meno di 3 ore',
    'Entro 2 ore',
    'Al massimo 90 minuti',
    'Tra mezz’ora e un’ora',
    'Qualcosa tra 30 minuti e 2 ore',
    'Between 30 minutes and an hour',
    '30 minutes, an hour at most',
    'Più di 3 ore non posso aspettare',
    'Oltre le 3 ore non mi va bene',
    'Più di 2 ore non va bene',
    'Più di 2 ore no',
    'Se ci mette più di 3 ore non mi interessa',
    'Over 3 hours is no good',
    'More than 3 hours won’t work for me',
    'If it takes more than 3 hours I’m not interested',
    'Se supera le 3 ore non mi interessa',
    'Massimo 3 ore, più di 3 ore non posso',
    'Little more than an hour',
    'Non hai niente che non superi le 3 ore?',
    'Un regalo veloce senza metterci più di 2 ore',
    'Senza impiegare più di 3 ore',
    'Senza perderci più di un’ora',
    'Senza stare più di 2 ore ad aspettare',
    'Something nice without spending more than 2 hours',
    'A gift without it taking more than 2 hours',
    'Il vaso è bello ma ci mette più di 5 ore, hai qualcosa di simile più veloce?',
    'Mi piace il vaso ma ci vogliono più di 5 ore, qualcosa di simile?',
    'Il paralume richiede più di 6 ore, hai qualcosa di simile ma più rapido?',
    'The vase is nice but takes more than 5 hours, anything similar but quicker?',
    'Something similar to the vase but faster, that one takes over 5 hours',
    'Che cosa si stampa in mezz ora?',
    'Un po’ più di un’ora',
    'Somewhat more than an hour',
    'Odio le stampe da più di 3 ore',
    'I hate prints over 3 hours',
    'Più di 3 ore? No grazie',
    'Over 3 hours? No thanks',
    'Più di 3 ore è esagerato',
    'Over 2 hours is too slow',
    '2 ore o più o meno',
  ])('gives the longest time wanted for «%s»', (question) => {
    const input = ask(question).toolCalls?.[0]?.input
    expect(input).toHaveProperty('maxPrintMinutes', expect.any(Number))
    expect(input).not.toHaveProperty('minPrintMinutes')
  })

  it.each([
    'Qualcosa in più di 3 ore',
    'Non ho fretta, qualcosa da più di 3 ore',
    'Che superi le 3 ore',
    'Qualcosa + di 3 ore',
    'Più di 90 minuti ma meno di 3 ore',
    'Più di mezz’ora ma meno di un’ora',
    'Something over 3 hours',
    'I want a print that takes more than 3 hours',
    '3 ore o più',
    'Un progetto da 3 ore o più di stampa',
    '3 hours or more, please',
    'Almeno 3 ore',
    'Non meno di 3 ore',
    'Not less than 2 hours',
    'Da 3 ore in su',
    'Simile al vaso, ma da più di 3 ore',
    'Something like the vase but longer than 3 hours',
    'Vorrei una stampa lunga, più di 3 ore',
    'Qualcosa di impegnativo, che richieda più di 3 ore',
    'What takes more than 3 hours?',
    'Quali progetti superano le 3 ore?',
    'Più di un’ora e un quarto d’ora',
    'Più di due ore e tre quarti d’ora',
    'Almeno 2 ore e un quarto d’ora',
    'Più di 2 ore e mezz’ora',
    'More than two hours and half an hour',
    'Più di un’ora e meno di 2 ore e mezza',
    'Da 3 ore in su cosa hai?',
    'Progetti da 3 ore in su simili al vaso',
    '3 hours or more like the vase',
    'Un regalo da 3 ore o più lungo',
    'Non ho fretta e vorrei una stampa di più di 3 ore',
    'Non riesco a trovare niente che duri più di 3 ore, tu hai qualcosa?',
    'A toy for my cat that takes more than 3 hours',
    'I can’t find anything that takes more than 3 hours, do you have one?',
    'Non hai niente sopra le 3 ore?',
    'Qualcosa senza supporti da più di 3 ore',
    'Something without supports that takes more than 3 hours',
    'Più di 3 ore, non ho fretta',
    'Qualcosa da più di 3 ore non troppo caro',
    'No rush, more than 3 hours',
    'Non ho fretta, anche più di 5 ore',
    'Non meno di un’ora e non più di 3 ore',
    'Almeno un’ora ma non più di 3 ore',
    'Che cosa ci mette più di 3 ore?',
    'Quale progetto richiede più di 3 ore?',
    'Something that needs more than 3 hours',
    'Qualcosa che dura più di 3 ore, per il fine settimana',
    'Which ones take over 3 hours?',
  ])('gives the shortest time wanted for «%s»', (question) => {
    expect(ask(question).toolCalls?.[0]?.input).toHaveProperty('minPrintMinutes', expect.any(Number))
  })

  it.each([
    ['Tra mezz’ora e un’ora', { maxPrintMinutes: 60 }],
    ['Un regalo da 20 minuti a un’ora e mezza', { maxPrintMinutes: 90 }],
    ['From 30 minutes to 2 hours', { maxPrintMinutes: 120 }],
    ['Più di un’ora e un quarto d’ora', { minPrintMinutes: 76 }],
    ['Più di due ore e tre quarti d’ora', { minPrintMinutes: 166 }],
    ['More than two hours and half an hour', { minPrintMinutes: 151 }],
    ['Più di un’ora e meno di 2 ore e mezza', { minPrintMinutes: 61, maxPrintMinutes: 150 }],
    ['Più di 90 minuti ma meno di 3 ore', { minPrintMinutes: 91, maxPrintMinutes: 180 }],
    ['Massimo 3 ore, più di 3 ore non posso', { maxPrintMinutes: 180 }],
    ['In 3h20', { maxPrintMinutes: 200 }],
    ['Da un’ora a 3 ore', { maxPrintMinutes: 180 }],
    ['Qualcosa in 2 ore, mi serve entro 24 ore', { maxPrintMinutes: 120 }],
    ['Tra 20 minuti esco, che cosa si stampa in 2 ore?', { maxPrintMinutes: 120 }],
    ['Almeno un’ora ma non più di 3 ore', { minPrintMinutes: 60, maxPrintMinutes: 180 }],
    ['Che cosa si stampa in un’ora e mezz ora?', { maxPrintMinutes: 90 }],
  ])('counts each time once for «%s»', (question, input) => {
    expect(ask(question).toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'it', ...input } }])
  })

  it.each([
    ['it', 'Simile al vaso, niente sopra le 3 ore', { maxPrintMinutes: 180 }],
    ['en', 'Something like the vase, nothing over 3 hours', { maxPrintMinutes: 180 }],
    ['it', 'Simile al vaso, ma da più di 3 ore', { minPrintMinutes: 181 }],
  ])('keeps the time beside a project’s name, %s: «%s»', (locale, question, input) => {
    expect(ask(question, locale).toolCalls).toEqual([{ name: 'find_projects', input: { locale, ...input, likeId: 'vaso-a-spirale' } }])
  })

  it.each([
    ['it', 'Più di 9 ore', 'Nessun progetto si stampa in più di 9 ore.'],
    ['it', 'Almeno 9 ore', 'Nessun progetto si stampa in 9 ore o più.'],
    ['it', 'Simile al vaso, in più di 9 ore', 'Nessun progetto simile si stampa in più di 9 ore.'],
    ['en', 'More than 9 hours but under 10 hours', 'No design prints in more than 9 hours and 10 hours or less.'],
  ])('says so when nothing takes that long, %s: «%s»', (locale, question, text) => {
    expect(ask(question, locale, []).text).toBe(text)
  })

  it('asks which project when the one named is not on sale', () => {
    const asked = request('Hai qualcosa di simile alla trottola?', 'it', [])
    const [found] = asked.toolResults
    expect(answer({ ...asked, toolResults: [{ ...found!, output: { projects: [], notOnSale: true } }] })).toEqual({ text: 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.' })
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

  it.each([
    ['it', 'Quanto costano la trottola e il vaso?', ['trottola', 'vaso-a-spirale']],
    ['it', 'Quanto costa il vaso a spirale e la trottola?', ['vaso-a-spirale', 'trottola']],
    ['it', 'Meglio il vaso o la trottola?', ['vaso-a-spirale', 'trottola']],
    ['it', 'Quanto costano trottola, vaso e razzo?', ['trottola', 'vaso-a-spirale', 'razzo-da-scrivania']],
    ['en', 'How much are the vase and the spinning top?', ['vaso-a-spirale', 'trottola']],
    // Named to be left out.
    ['it', 'Quanto costa il vaso, non la trottola?', ['vaso-a-spirale']],
    ['it', 'Oltre al vaso, quanto costa la trottola?', ['trottola']],
    ['it', 'Oltre al vaso e alla trottola, quanto costa il razzo?', ['razzo-da-scrivania']],
    ['it', 'Voglio la trottola, non il vaso né il razzo', ['trottola']],
    ['en', 'I don’t want the vase, how much is the rocket?', ['razzo-da-scrivania']],
  ] as const)('speaks of every project the question names, in its order: %s, %s', (locale, question, ids) => {
    const found = projects(locale)
    const { text, toolCalls } = ask(question, locale, found)
    expect(toolCalls?.map(({ input }) => (input as { id: string }).id)).toEqual(ids)
    for (const { id, name, price } of found) expect(text?.includes(`${name} ${locale === 'it' ? 'costa' : 'costs'} ${price}`), id).toBe((ids as readonly string[]).includes(id))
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

  describe('and the reviews', () => {
    const rated = (locale: 'it' | 'en', scores: Record<string, Score>) =>
      sortProducts(listProducts(database, locale), 'rating', new Map(Object.entries(scores))).map((product) => plainProject(locale, product, scores[product.id]))
    const VASE = { 'vaso-a-spirale': { average: 4.4999, count: 2 } }

    it.each([
      ['Qual è il più apprezzato?', undefined],
      ['Qual è il progetto con il voto più alto?', undefined],
      ['Qual è il meglio recensito tra quelli che si stampano in un’ora?', 60],
      ['Qual è il piu apprezzato?', undefined],
      ['Quale ha le recensioni migliori?', undefined],
      ['Which one is the best rated?', undefined],
      ['Which one is rated highest?', undefined],
      ['Which design has the highest average rating?', undefined],
      ['What do people like? The highest rated', undefined],
    ])('asks for the best rated for «%s»', (question, maxPrintMinutes) => {
      expect(ask(question).toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'it', maxPrintMinutes, bestRatedFirst: true } }])
    })

    it('names the first of the best rated, with the vote as the catalogue writes it', () => {
      const best = ask('Qual è il più apprezzato?', 'it', rated('it', { ...VASE, trottola: { average: 4, count: 9 } }))
      expect(best.text).toBe('Il più apprezzato è Vaso a spirale: 4,5 su 5, con 2 recensioni. Si stampa in 5 ore e 40 minuti.')
      expect(best.toolCalls).toEqual([{ name: 'show_project', input: { locale: 'it', id: 'vaso-a-spirale' } }])
      expect(ask('Which is the best rated?', 'en', rated('en', { trottola: { average: 5, count: 1 } })).text).toContain('5 out of 5, from 1 review.')
    })

    it('makes none up when nobody has reviewed anything', () => {
      const none = ask('Qual è il più apprezzato?', 'it', rated('it', {}))
      expect(none).toEqual({ text: 'Nessun progetto ha ancora recensioni, quindi non so dirti qual è il più apprezzato.' })
      expect(ask('Qual è il più apprezzato in meno di un’ora?', 'it', rated('it', {})).text).toBe('Tra i progetti che si stampano in 1 ora o meno nessuno ha ancora recensioni.')
      expect(ask('Qual è il più apprezzato in 1 minuto?', 'it', []).text).toBe('Nessun progetto si stampa in 1 minuto o meno.')
    })

    it('says the vote of a project that has one, and nothing of one that has none', () => {
      const projects = rated('it', VASE)
      expect(ask('Quanto costa il vaso?', 'it', projects).text).toMatch(/Voto medio 4,5 su 5, con 2 recensioni\.$/)
      expect(ask('Cerco qualcosa per la casa', 'it', projects).text).toMatch(/^Ti consiglio Vaso a spirale.*Voto medio 4,5 su 5, con 2 recensioni\.$/)
      expect(ask('Quanto costa la trottola?', 'it', projects).text).not.toMatch(/voto|recension/i)
    })

    it('reads a question full of spaces at once', () => {
      const started = performance.now()
      ask(`Un regalo in 3${' '.repeat(50_000)}giorni`)
      expect(performance.now() - started).toBeLessThan(500)
    })

    it('reads no more of a question than the box takes', () => {
      const started = performance.now()
      ask(`${'a'.repeat(100_000)} simile`)
      expect(performance.now() - started).toBeLessThan(500)
    })

    it('does not take what others bought for an order either when no project is named', () => {
      expect(ask('Che cosa hanno comprato gli altri?')).toEqual({ text: expect.stringMatching(/^Che cosa hanno comprato gli altri non lo vedo/) })
      expect(ask('E gli altri cosa hanno comprato?')).toEqual({ text: expect.stringMatching(/^Che cosa hanno comprato gli altri non lo vedo/) })
    })

    it.each([
      ['it', 'Quante volte è stato comprato il vaso?'],
      ['it', 'Quanto hanno pagato gli altri il vaso?'],
      ['it', 'Il vaso è stato comprato da molti?'],
      ['it', 'Gli altri quanto hanno speso per il vaso?'],
      ['it', 'Quanti hanno comprato il vaso?'],
      ['it', 'Qualcuno ha già comprato il vaso?'],
      ['it', 'C’è qualcuno qui che ha comprato il vaso?'],
      ['it', 'C’è qualcuno, oltre a me, che ha comprato il vaso?'],
      ['it', 'C’è qualcuno, per caso, che ha comprato il vaso?'],
      ['en', 'What did others pay for the vase?'],
      ['it', 'Quanto hanno pagato tutti gli altri il vaso?'],
      ['it', 'Quanto hanno pagato il vaso le altre persone?'],
      ['it', 'Il vaso è stato pagato dagli altri?'],
      ['en', 'How much did everyone pay for the vase?'],
      ['en', 'Did anyone else buy the vase?'],
      ['en', 'Do many people buy the vase?'],
      ['en', 'How much did others pay for the vase?'],
      ['en', 'How many times has the vase been bought?'],
      ['en', 'Was the vase bought by many people?'],
    ] as const)('says of a project that it does not see who bought it: %s, %s', (locale, question) => {
      const found = projects(locale)
      expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale } }] })
      expect(ask(question, locale, found).text).toMatch(locale === 'it' ? /^Vaso a spirale costa .*gli altri non lo vedo/ : /^Spiral vase costs .*can’t see what others bought/)
    })

    it.each([
      ['it', 'Qualcuno mi sa dire dov’è il vaso comprato ieri?'],
      ['it', 'Quante volte ho comprato il vaso?'],
      ['it', 'Quanto ho pagato il vaso?'],
      ['it', 'Il vaso è stato comprato?'],
      ['it', 'È stato ordinato da molti giorni il vaso, quando arriva?'],
      ['en', 'Can anyone tell me where the vase I bought is?'],
      ['en', 'Did I pay for the vase?'],
      // Whoever is asked for help, what is paid is of the person asking.
      ['it', 'Qualcuno controlla se il vaso è stato pagato?'],
      ['it', 'Nessuno mi ha spedito il vaso pagato ieri'],
      ['it', 'C’è qualcuno? Il vaso pagato ieri non arriva'],
      ['it', 'Qualcuno mi conferma che il vaso è stato pagato?'],
      ['it', 'Sono un vostro cliente, quanto è stato pagato il vaso?'],
      ['it', 'C’è qualcuno che mi sa dire dov’è il vaso comprato ieri?'],
      ['it', 'Il vaso è stato ordinato da pochi minuti, si può annullare?'],
      ['it', 'Il vaso e la trottola sono stati pagati insieme?'],
      ['it', 'Quante volte è stato pagato il vaso?'],
      ['it', 'Qualcuno potrebbe dirmi quando arriva la trottola ordinata?'],
      ['en', 'Does anyone know if the vase was paid?'],
      ['en', 'Is anyone there? The vase was paid yesterday and never arrived'],
      ['en', 'Can anyone check if the vase was paid?'],
      ['en', 'Nobody sent me the vase paid yesterday'],
      ['en', 'I’m a customer, was the vase paid?'],
      ['en', 'Was the vase paid together with the rocket?'],
    ] as const)('still looks among the orders of who asks: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'read_orders' }] })
    })

    it.each([
      ['en', 'Can someone help me buy the vase?'],
      ['en', 'Does anyone pay with PayPal?'],
      ['en', 'How do people pay?'],
      ['en', 'How much do people pay for the shipping?'],
      ['en', 'How much do people pay with PayPal?'],
      ['en', 'How much does everyone pay to ship the vase?'],
      ['en', 'Can customers pay by card?'],
      ['en', 'How do people pay for the vase?'],
      ['en', 'How much do I pay for the vase?'],
      ['it', 'Qualcuno mi aiuta a comprare il vaso?'],
    ] as const)('and still says where one buys: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toEqual({ text: expect.stringMatching(/^(Io posso solo consigliare|I can only recommend)/) })
    })

    describe('after it has asked which project', () => {
      const reply = (before: string, question: string) => {
        const { messages, ...rest } = request(question)
        // Asked because no project was named, or because the one named is not on sale.
        const which = answer(request(before)).text ?? 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.'
        return answer({ ...rest, messages: [...messages.slice(0, 1), { role: 'user', text: before }, { role: 'assistant', text: which }, ...messages], userMessages: ['{"locale": "it"}', before, '{"locale": "it"}', question] })
      }

      it.each([
        ['Fammi vedere progetti simili', 'Vaso a spirale', undefined],
        ['Hai qualcosa di simile, in meno di 2 ore?', 'Al vaso', 120],
        ['Hai qualcosa di simile in meno di 4 ore?', 'Al vaso, in meno di 1 ora', 60],
        ['Fammi vedere progetti simili', 'Vaso a spirale, grazie', undefined],
        ['Fammi vedere progetti simili', 'Come il vaso', undefined],
        ['Fammi vedere progetti simili', 'Il vaso ma non il razzo', undefined],
        ['Show me something similar', 'The spiral vase, please', undefined],
        ['Hai qualcosa di simile alla trottola?', 'Vaso a spirale', undefined],
        ['Hai qualcosa di simile alla trottola in meno di 3 ore?', 'al vaso', 180],
        ['Anything similar to the spinning top?', 'Spiral vase', undefined],
      ])('goes on with the question: %s, %s', (before, question, maxPrintMinutes) => {
        expect(reply(before, question)).toMatchObject({ toolCalls: [{ name: 'find_projects', input: { likeId: 'vaso-a-spirale', maxPrintMinutes } }] })
      })

      it.each((['it', 'en'] as const).flatMap((locale) => listProducts(database, locale).map(({ id, name }) => [name, id])))('knows every project by its name: %s', (name, likeId) => {
        expect(reply('Fammi vedere progetti simili', name)).toMatchObject({ toolCalls: [{ name: 'find_projects', input: { likeId } }] })
      })

      it.each(['Dimmi del vaso', 'Lascia stare, dimmi solo del razzo', 'cosa dice la gente del vaso', 'come è fatto il vaso', 'Never mind, tell me about the rocket', 'how long does the vase take', 'Show me the vase'])(
        'does not take another request for the name: %s',
        (question) => {
          expect(reply('Fammi vedere progetti simili', question)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'it' } }] })
        },
      )

      it('answers another question for what it is', () => {
        expect(reply('Fammi vedere progetti simili', 'Quanto costa il vaso?')).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'it' } }] })
        expect(reply('Fammi vedere progetti simili', 'Che cosa ho comprato?')).toMatchObject({ toolCalls: [{ name: 'read_orders' }] })
      })
    })

    it('sends to the catalogue for what people wrote', () => {
      expect(ask('Che cosa dicono le recensioni del vaso?', 'it', rated('it', VASE)).text).toMatch(/si legge nella sua pagina\.$/)
      expect(ask('Chi ha recensito il vaso?', 'it', rated('it', VASE)).text).toMatch(/si legge nella sua pagina\.$/)
    })

    it.each([
      'Che cosa pensano le persone del vaso?',
      'Cosa ne pensano i clienti del vaso?',
      'Che cosa dice la gente del vaso?',
      'Cosa si dice del vaso?',
      'Ci sono opinioni sul vaso?',
      'Cosa hanno detto del vaso?',
      'Cosa hanno scritto del vaso?',
    ])('sends to its page also when the question does not name the reviews: %s', (question) => {
      expect(ask(question, 'it', rated('it', VASE)).text).toMatch(/si legge nella sua pagina\.$/)
    })

    it.each([
      'What do people say about the vase?',
      'What do customers think of the vase?',
      'Who reviewed the vase?',
      'Has anyone reviewed the vase?',
      'Any opinions on the vase?',
      'Is there any feedback on the vase?',
      'What are people saying about the vase?',
      'What have users said about the vase?',
      'What does everybody think of the vase?',
      'What do they say about the vase?',
    ])('sends to its page in English too: %s', (question) => {
      expect(ask(question, 'en', rated('en', VASE)).text).toMatch(/you can read it on its page\.$/)
    })

    it.each([
      ['it', 'Cosa ne dice chi ha comprato il vaso?'],
      ['it', 'Chi l’ha comprato che cosa pensa del vaso?'],
      ['it', 'Che cosa dicono i clienti che hanno acquistato il vaso?'],
      ['it', 'Cosa pensa del vaso chi l’ha comprato?'],
      ['it', 'Che cosa dice del vaso chi lo ha già comprato?'],
      ['it', 'Che cosa dicono gli altri che hanno comprato il vaso?'],
      ['it', 'Cosa ne pensano quelli che hanno comprato il vaso?'],
      ['en', 'What do those who bought the vase think?'],
      ['en', 'What do customers who recently bought the vase say?'],
      ['en', 'What do people who have ordered the vase say?'],
      ['en', 'What does anyone who’s already bought the vase think?'],
    ] as const)('takes who bought a project for other people, not for an order: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'find_projects' }] })
      expect(ask(question, locale, rated(locale, VASE)).text).toMatch(/(si legge nella sua pagina|you can read it on its page)\.$/)
    })

    it.each([
      ['it', 'Quante persone hanno comprato il vaso?'],
      ['it', 'Qualcuno ha comprato il vaso?'],
      ['it', 'In quanti hanno comprato il vaso?'],
      ['it', 'Quanta gente ha comprato il vaso?'],
      ['it', 'C’è gente che ha già comprato il vaso?'],
      ['it', 'Qualcun altro ha comprato il vaso?'],
      ['it', 'Chi altro ha comprato il vaso?'],
      ['it', 'Da chi è stato comprato il vaso?'],
      ['it', 'Nessun altro ha comprato il vaso?'],
      ['it', 'Un altro cliente ha comprato il vaso?'],
      ['en', 'Has another customer bought the vase?'],
      ['en', 'Who else has bought the vase?'],
      ['en', 'How many people bought the vase?'],
      ['en', 'Has anyone bought the vase?'],
    ] as const)('answers about the project when the question is only who bought it: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'find_projects' }] })
    })

    it.each([
      ['it', 'Che cosa ha comprato chi ha comprato il vaso?'],
      ['it', 'Chi ha comprato il vaso cosa ha comprato anche?'],
      ['it', 'Cosa comprano quelli che hanno comprato il vaso?'],
      ['it', 'Mi dici che cosa ha comprato chi ha comprato il vaso?'],
      ['it', 'Che cosa hanno comprato gli altri con il vaso?'],
      ['it', 'Cosa hanno comprato gli altri clienti insieme al vaso?'],
      ['it', 'Gli altri cosa hanno comprato con il vaso?'],
      ['it', 'Gli altri clienti cosa hanno comprato insieme al vaso?'],
      ['it', 'Cosa hanno comprato con il vaso gli altri?'],
      ['it', 'Cosa comprano gli altri insieme al vaso?'],
      ['it', 'Cosa compra la gente con il vaso?'],
      ['it', 'Che cosa compra chi compra il vaso?'],
      ['it', 'Che cosa hanno già comprato gli altri con il vaso?'],
      ['it', 'Che cosa ha già comprato chi ha comprato il vaso?'],
      ['it', 'Cos’altro compra chi compra il vaso?'],
      ['it', 'Chi compra il vaso cosa compra di solito?'],
      ['it', 'Cosa viene acquistato di solito con il vaso?'],
      ['en', 'Can you tell me what people usually buy with the vase?'],
      ['en', 'What is usually bought with the vase?'],
      ['en', 'What did everyone else buy with the vase?'],
      ['it', 'Con il vaso cosa si compra?'],
      ['it', 'Cosa hanno comprato con il vaso?'],
      ['en', 'What are people buying with the vase?'],
      ['it', 'Cosa hanno comprato tutti con il vaso?'],
      ['it', 'Cosa ha comprato chi ha scelto il vaso?'],
      ['it', 'Quale progetto viene comprato con il vaso?'],
      ['it', 'Cosa è stato acquistato con il vaso?'],
      ['it', 'Che cosa è stato comprato insieme al vaso?'],
      ['it', 'Cosa si compra di solito con il vaso?'],
      ['it', 'Cosa comprano gli utenti con il vaso?'],
      ['it', 'Chi compra il vaso compra anche altro?'],
      ['it', 'Che altro ha comprato chi ha preso il vaso?'],
      ['en', 'What’s usually bought with the vase?'],
      ['en', "What's often bought together with the vase?"],
      ['en', 'What has been bought with the vase?'],
      ['en', 'What else was ordered with the vase?'],
      ['en', 'Tell me what others bought with the vase'],
      ['en', 'Can you tell me what other customers bought with the vase?'],
      ['en', 'What do other shoppers buy with the vase?'],
      ['en', 'What do people usually buy with the vase?'],
      ['en', 'What do people who buy the vase also buy?'],
      ['en', 'Can you tell me what people who bought the vase also bought?'],
      ['en', 'What did other customers buy with the vase?'],
      ['en', 'What do people buy with the vase?'],
      ['en', 'What else did people who bought the vase buy?'],
      ['en', 'What have those who bought the vase also bought?'],
    ] as const)('sends to its page for what others bought with it: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'find_projects' }] })
      expect(ask(question, locale, rated(locale, VASE)).text).toMatch(/(è scritto nella sua pagina|it is on its page)\.$/)
    })

    it.each([
      ['it', 'Quando ho comprato il vaso?'],
      ['it', 'Chi ti ha detto che cosa ho comprato?'],
      ['en', 'When have I bought the vase?'],
      ['en', 'What did I pay for the vase I bought?'],
      ['en', 'Have I ordered something like the vase?'],
      ['it', 'Chi ha comprato il vaso ha comprato quello che ho comprato io?'],
      ['it', 'Mi dici che cosa ho comprato?'],
      ['it', 'Ho per caso già comprato il vaso?'],
      ['it', 'Cosa avevo già comprato?'],
      ['it', 'Vorrei rivedere quello che avevo acquistato'],
      ['it', 'Mostrami i progetti acquistati'],
      ['it', 'Mostrami gli altri progetti acquistati'],
      ['it', 'Mostra tutti i progetti comprati'],
      ['it', 'Qual è l’ultimo progetto acquistato?'],
      ['it', 'Il vaso ordinato a che punto è?'],
      ['it', 'Il vaso comprato la settimana scorsa quanto costava?'],
      ['it', 'Che cosa è stato ordinato?'],
      ['en', 'I have already bought the vase, right?'],
      ['en', 'We have already ordered the vase'],
      ['en', 'I’d bought a vase, how much was it?'],
      ['en', 'Show me the designs purchased'],
      ['en', 'What was the last design bought?'],
      ['en', 'Was the vase already ordered?'],
      ['en', 'What’s the status of the vase ordered last week?'],
      ['en', 'What was ordered?'],
      ['it', 'Quanto è costato il vaso comprato con lo sconto?'],
      ['it', 'Il vaso ordinato con la trottola è partito?'],
      ['it', 'Qual è lo stato del vaso ordinato con la trottola?'],
      ['it', 'Il vaso acquistato ieri è arrivato rotto, chi contatto?'],
      ['it', 'A chi posso chiedere del vaso ordinato?'],
      ['en', 'How much was the vase bought with the discount?'],
      ['en', 'How much was the vase ordered with the rocket?'],
      ['en', 'Who do I contact about the vase purchased?'],
      ['it', 'Come contatto il servizio clienti per il vaso acquistato?'],
      ['en', 'How do I contact customer service about the vase purchased?'],
      ['it', 'A che punto è il vaso ordinato insieme alla trottola?'],
      ['it', 'Che fine ha fatto il vaso ordinato con la trottola?'],
      ['en', 'What happened to the vase ordered with the rocket?'],
      ['en', 'Can you tell me what I bought?'],
      ['en', 'Which orders did I make for other people?'],
      ['it', 'Il vaso comprato ieri, quando arriva?'],
      ['it', 'Appena ordinato il vaso, dov’è?'],
      ['en', 'Where is the vase bought yesterday?'],
      ['en', 'Just ordered the vase, how much was it?'],
      ['en', 'What did customers order in order 1001?'],
    ] as const)('still takes what I bought for an order of mine: %s, %s', (locale, question) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'read_orders' }] })
    })

    it.each([
      ['it', 'Che cosa pensi del vaso?'],
      ['it', 'Dimmi del vaso'],
      ['it', 'Qual è la tua opinione sul vaso?'],
      ['it', 'Un tuo parere sul vaso?'],
      ['it', 'Come si dice vaso in inglese?'],
      ['en', 'What is your opinion of the vase?'],
      ['en', 'What is your honest opinion of the vase?'],
      ['en', 'What do you think of the vase?'],
      ['en', 'I am looking for the vase'],
    ] as const)('does not when nobody asks what people think: %s, %s', (locale, question) => {
      expect(ask(question, locale, rated(locale, VASE)).text).not.toMatch(/pagina|its page/)
    })
  })

  describe('and what is similar to a project', () => {
    const [VASE, GEAR] = ['vaso-a-spirale', 'ingranaggio-a-sedici-denti']
    const similar = (locale: 'it' | 'en', id: string) => similarTo(listProducts(database, locale), id, []).map((product) => plainProject(locale, product))

    it.each([
      ['it', 'Hai qualcosa di simile al Vaso a spirale?', VASE, undefined],
      ['it', 'Un’alternativa al vaso, in meno di due ore?', VASE, 120],
      ['it', 'Mostrami progetti uguali o simili al vaso', VASE, undefined],
      ['en', 'Do you have a vase or similar?', VASE, undefined],
      ['it', 'Vorrei comprare un vaso o simili, che si stampi in 3 ore', VASE, 180],
      ['it', 'Cosa posso comprare di uguale o simile al vaso?', VASE, undefined],
      ['it', 'Quanto pago un vaso o simili?', VASE, undefined],
      ['en', 'I want to buy a vase or similar', VASE, undefined],
      ['en', 'What can I buy that is the same or similar to the vase?', VASE, undefined],
      ['it', 'Che cosa somiglia all’ingranaggio?', GEAR, undefined],
      ['it', 'Vorrei comprare qualcosa di simile al vaso', VASE, undefined],
      ['it', 'Ho comprato il vaso, che cosa c’è di simile?', VASE, undefined],
      ['it', 'Ho già la trottola, hai qualcosa di simile al vaso?', VASE, undefined],
      ['it', 'Qualcosa di simile al vaso ma non il razzo', VASE, undefined],
      ['it', 'Mi piace il vaso, hai qualcosa di simile ma non il razzo?', VASE, undefined],
      ['it', 'Oltre al vaso, hai qualcosa di simile?', VASE, undefined],
      ['en', 'I love the vase, do you have similar ones besides the lampshade?', VASE, undefined],
      ['en', 'Anything similar to the sixteen-tooth gear?', GEAR, undefined],
      ['en', 'Do you have something like the vase that prints in under 3 hours?', VASE, 180],
    ] as const)('asks for it: %s, %s', (locale, question, likeId, maxPrintMinutes) => {
      expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale, maxPrintMinutes, likeId } }] })
    })

    it.each([
      // Less than the project named.
      ['it', 'Hai qualcosa di simile al Vaso a spirale, ma più economico?', { cheaper: true }],
      ['it', 'Qualcosa di simile al vaso che costi meno', { cheaper: true }],
      ['it', 'Un’alternativa meno cara al vaso?', { cheaper: true }],
      ['it', 'Il vaso è troppo caro, hai qualcosa di simile?', { cheaper: true }],
      ['it', 'Il vaso costa 3,90 euro, c’è qualcosa di simile che costa meno?', { cheaper: true }],
      ['it', 'Vorrei spendere meno: qualcosa di simile al vaso?', { cheaper: true }],
      ['en', 'Anything like the spiral vase but cheaper?', { cheaper: true }],
      ['en', 'Something similar to the vase that costs less', { cheaper: true }],
      ['en', 'The vase is too expensive, any alternative?', { cheaper: true }],
      ['en', 'A less expensive alternative to the vase?', { cheaper: true }],
      // An amount, left out or included.
      ['it', 'Qualcosa di simile al vaso sotto i 3 euro', { maxPriceCents: 299 }],
      ['it', 'Qualcosa di simile al vaso sotto i 2,30 €?', { maxPriceCents: 229 }],
      ['it', 'Qualcosa di simile al vaso che costi meno di 3 euro', { maxPriceCents: 299 }],
      ['it', 'Simile al vaso, meno di tre euro', { maxPriceCents: 299 }],
      ['it', 'Simile al vaso, al massimo 2,45 euro', { maxPriceCents: 245 }],
      ['it', 'Simile al vaso, fino a 2 euro e 50', { maxPriceCents: 250 }],
      ['it', 'Simile al vaso, 3 euro al massimo', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, non più di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Ho 3 euro, hai qualcosa di simile al vaso?', { maxPriceCents: 300 }],
      ['it', 'Qualcosa di simile al vaso sotto gli 80 centesimi', { maxPriceCents: 79 }],
      ['en', 'Something like the vase under €3', { maxPriceCents: 299 }],
      ['en', 'Something like the vase for less than 3 euros', { maxPriceCents: 299 }],
      ['en', 'Similar to the vase, up to 2.45 euros', { maxPriceCents: 245 }],
      ['en', 'Similar to the vase, 3 euros or less', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase, no more than €3.50', { maxPriceCents: 350 }],
      ['it', 'Simile al vaso che non costi più di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, non voglio spendere più di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso senza spendere più di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, non vorrei spendere oltre i 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso con un prezzo massimo di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso con un massimo di 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, spesa massima 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, max. 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, budget: 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso senza superare i 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso tra 1 e 3 euro', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso, da 3 euro in giù', { maxPriceCents: 300 }],
      ['it', 'Simile al vaso sotto euro 3', { maxPriceCents: 299 }],
      ['it', 'Simile al vaso, prezzo inferiore ai 3 euro', { maxPriceCents: 299 }],
      ['it', 'Simile al vaso al di sotto dei 3 euro', { maxPriceCents: 299 }],
      ['it', 'Simile al vaso, meno di due euro e cinquanta', { maxPriceCents: 249 }],
      ['en', 'Something similar to the vase that doesn’t cost more than 3 euros', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase, I don’t want to spend more than 3 euros', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase, I can’t spend over €3', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase with a maximum price of 3 euros', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase with a €3 budget', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase, max. €3', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase, not exceeding 3 euros', { maxPriceCents: 300 }],
      ['en', 'Something like the vase for 3 euros', { maxPriceCents: 300 }],
      ['en', 'Similar to the vase under EUR 3', { maxPriceCents: 299 }],
      ['it', 'Qualcosa di simile al vaso con un prezzo più basso', { cheaper: true }],
      ['it', 'Quali progetti simili al vaso hanno un prezzo minore?', { cheaper: true }],
      ['it', 'Qualcosa di simile al vaso che costi molto meno', { cheaper: true }],
      ['it', 'Qualcosa di simile al vaso che non sia così caro', { cheaper: true }],
      ['it', 'Simile al vaso ma piu’ economico', { cheaper: true }],
      ['it', 'Il vaso è caro, qualcosa di simile?', { cheaper: true }],
      ['it', 'Simili al vaso ma economici', { cheaper: true }],
      ['en', 'Similar to the vase with a lower price', { cheaper: true }],
      ['en', 'Something similar to the vase that costs a lot less', { cheaper: true }],
      ['en', 'Similar to the vase but less pricey', { cheaper: true }],
      ['en', 'Similar to the vase, but I want to pay less', { cheaper: true }],
      ['en', 'Something similar to the vase that’s not so expensive', { cheaper: true }],
      ['en', 'Something similar to the vase that doesn’t cost as much', { cheaper: true }],
      ['en', 'A cheap alternative to the vase?', { cheaper: true }],
      ['en', 'I can’t afford the vase, anything similar?', { cheaper: true }],
      ['it', 'Per 3 euro hai qualcosa di simile al vaso?', { maxPriceCents: 300 }],
      ['it', 'Con 3 euro trovo qualcosa di simile al vaso?', { maxPriceCents: 300 }],
      ['it', 'Hai qualcosa per 3 euro simile al vaso?', { maxPriceCents: 300 }],
      ['en', 'For 3 euros, is there anything similar to the vase?', { maxPriceCents: 300 }],
      ['en', 'Do you have anything for 3 euros similar to the vase?', { maxPriceCents: 300 }],
      ['it', 'Ho comprato il vaso e vorrei qualcosa di simile sotto i 3 euro', { maxPriceCents: 299 }],
      ['it', 'Il vaso costa un po’ troppo, qualcosa di simile?', { cheaper: true }],
      ['it', 'Il vaso è bellissimo ma caro, hai qualcosa di simile?', { cheaper: true }],
      ['it', 'Il vaso mi sembra caro, hai qualcosa di simile?', { cheaper: true }],
      ['en', 'The vase is nice but expensive, anything similar?', { cheaper: true }],
      ['en', 'The vase costs a bit too much, anything similar?', { cheaper: true }],
      ['en', 'The vase looks expensive, anything similar?', { cheaper: true }],
      ['it', 'Quale progetto simile al vaso è sotto i 3 euro?', { maxPriceCents: 299 }],
      ['it', 'Il mio budget è sotto i 3 euro, hai qualcosa di simile al vaso?', { maxPriceCents: 299 }],
      ['it', 'Qualcosa di simile al vaso il cui prezzo è sotto i 3 euro', { maxPriceCents: 299 }],
      ['en', 'Which design similar to the vase is under 3 euros?', { maxPriceCents: 299 }],
      ['en', 'My budget is under 3 euros, anything similar to the vase?', { maxPriceCents: 299 }],
      ['it', 'Cosa c’è per 3 euro di simile al vaso?', { maxPriceCents: 300 }],
      ['it', 'Ho pagato il vaso 3,90 euro e ora voglio spendere al massimo 3 euro: qualcosa di simile?', { maxPriceCents: 300 }],
      ['en', 'What can I get for 3 euros that’s similar to the vase?', { maxPriceCents: 300 }],
      ['it', 'Ho comprato il vaso, costava meno di 4 euro: qualcosa di simile?', {}],
      // What the project named costs, or cost, is not what one wants to spend.
      ['it', 'Il vaso era economico, hai qualcosa di simile?', {}],
      ['it', 'Ho pagato il vaso meno di 4 euro, hai qualcosa di simile?', {}],
      ['it', 'Ho speso meno di 4 euro per il vaso, hai qualcosa di simile?', {}],
      ['it', 'Ho uno sconto di 3 euro, hai qualcosa di simile al vaso?', {}],
      ['en', 'The vase was cheap, anything similar?', {}],
      ['en', 'I paid less than 4 euros for the vase, anything similar?', {}],
      ['en', 'I didn’t pay more than 4 euros for the vase, anything similar?', {}],
      ['en', 'The vase is under 4 euros, anything similar?', {}],
      ['en', 'With a 3 euro discount, is there anything similar to the vase?', {}],
      ['it', 'Il vaso costa meno di 4 euro, hai qualcosa di simile?', {}],
      ['it', 'Ho preso il vaso con 3,90 euro, qualcosa di simile?', {}],
      ['it', 'Il vaso è economico, hai qualcosa di simile?', {}],
      ['en', 'I bought the vase for €3.90, anything similar?', {}],
      ['en', 'I got the vase for 3.90 euros, do you have something similar?', {}],
      ['en', 'I love the vase for €3.90. Anything similar?', {}],
      ['en', 'The vase isn’t too expensive, anything similar?', {}],
      // With the time too.
      ['it', 'Qualcosa di simile al vaso sotto i 3 euro e in meno di tre ore', { maxPriceCents: 299, maxPrintMinutes: 180 }],
      ['en', 'Like the vase but cheaper, something similar in under 3 hours', { cheaper: true, maxPrintMinutes: 180 }],
      // Not a price to stay under.
      ['it', 'Qualcosa di simile al vaso, non meno di 3 euro', {}],
      ['it', 'Qualcosa di simile al vaso, più di 3 euro', {}],
      ['it', 'Il vaso costa 3,90 euro, hai qualcosa di simile?', {}],
      ['it', 'Il vaso non è troppo caro, hai qualcosa di simile?', {}],
      ['it', 'Qualcosa di simile al vaso, non deve essere più economico', {}],
      ['en', 'Similar to the vase, over 3 euros', {}],
      ['en', 'Similar to the vase, it doesn’t have to be cheaper', {}],
      ['en', 'Similar to the vase that takes less than 3 hours', { maxPrintMinutes: 180 }],
    ] as const)('minds what one wants to spend: %s, %s', (locale, question, input) => {
      expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale, likeId: VASE, ...input } }] })
    })

    it('keeps the price when it had to ask which project', () => {
      const before = 'Hai qualcosa di simile ma più economico, sotto i 3 euro?'
      const messages = [
        { role: 'user', text: before },
        { role: 'assistant', text: 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.' },
        { role: 'user', text: 'Il vaso' },
      ]
      expect(answer({ messages, userMessages: [before, 'Il vaso'], lastUserMessage: 'Il vaso', toolResults: [] } as unknown as MockModelRequest)).toEqual({
        toolCalls: [{ name: 'find_projects', input: { locale: 'it', cheaper: true, maxPriceCents: 299, likeId: VASE } }],
      })
    })

    it.each([
      ['Il vaso, sotto i 3 euro', { maxPriceCents: 299 }],
      ['Il vaso, fino a 3 euro', { maxPriceCents: 300 }],
      ['Il vaso, che costi meno', { cheaper: true }],
      ['Il vaso ma più economico', { cheaper: true }],
    ])('minds the price in the reply to which project: %s', (reply, input) => {
      const messages = [
        { role: 'user', text: 'Hai qualcosa di simile?' },
        { role: 'assistant', text: 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.' },
        { role: 'user', text: reply },
      ]
      expect(answer({ messages, userMessages: ['Hai qualcosa di simile?', reply], lastUserMessage: reply, toolResults: [] } as unknown as MockModelRequest)).toEqual({
        toolCalls: [{ name: 'find_projects', input: { locale: 'it', likeId: VASE, ...input } }],
      })
    })

    /** The last answer of a conversation: what the tools find is not in it. */
    const talk = (locale: 'it' | 'en', ...questions: string[]) => {
      const messages: { role: string; text: string }[] = []
      let last = answer(request(''))
      questions.forEach((question, at) => {
        messages.push({ role: 'user', text: `{"locale": "${locale}"}` }, { role: 'user', text: question })
        last = answer({ messages, userMessages: questions.slice(0, at + 1), lastUserMessage: question, toolResults: [] } as unknown as MockModelRequest)
        messages.push({ role: 'assistant', text: last.text ?? '' })
      })
      return last
    }
    const found = (locale: 'it' | 'en', input: object) => ({ toolCalls: [{ name: 'find_projects', input: { locale, likeId: VASE, ...input } }] })

    describe('with a number that has no unit (#275)', () => {
      it.each([
        ['it', 'Qualcosa di simile al Vaso a spirale sotto i 3?', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Simile al vaso, massimo 3', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Simile al vaso, sotto i tre, grazie', 'Intendi tre euro o tre ore di stampa?'],
        ['it', 'Qualcosa come il vaso, non più di 2,5', 'Intendi 2,5 euro o 2,5 ore di stampa?'],
        ['it', 'Simile al vaso, 3 al massimo', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Simile al vaso, più economico e sotto i 3', 'Intendi 3 euro o 3 ore di stampa?'],
        ['en', 'Something similar to the spiral vase under 3', 'Do you mean 3 euros or 3 hours of printing?'],
        ['it', 'Simile al vaso, in 2 ore, massimo 3', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Simile al vaso, massimo 1', 'Intendi 1 euro o 1 ora di stampa?'],
        ['it', 'Simile al vaso, sotto i 3 e mezzo', 'Intendi 3 euro e mezzo o 3 ore e mezza di stampa?'],
        ['it', 'Qualcosa di simile al Paralume a coste sotto i 3?', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Qualcosa sotto i 3 che somigli al vaso', 'Intendi 3 euro o 3 ore di stampa?'],
        ['en', 'Any prints under 3 similar to the vase?', 'Do you mean 3 euros or 3 hours of printing?'],
        ['en', 'Something similar to the printed vase under 3', 'Do you mean 3 euros or 3 hours of printing?'],
        ['it', 'Simile al vaso, al massimo 3', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Simile al vaso, che sia sotto i 3', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Sotto i 3 qualcosa di simile al vaso?', 'Intendi 3 euro o 3 ore di stampa?'],
        ['it', 'Qualcosa da stampare sotto i 3, simile al vaso', 'Intendi 3 euro o 3 ore di stampa?'],
        ['en', 'Anything under 3 similar to the spiral vase?', 'Do you mean 3 euros or 3 hours of printing?'],
        ['en', 'Something to print under 3, similar to the vase', 'Do you mean 3 euros or 3 hours of printing?'],
        ['en', 'Similar to the vase, 3 or less', 'Do you mean 3 euros or 3 hours of printing?'],
      ] as const)('asks what it counts: %s, %s', (locale, question, text) => {
        expect(ask(question, locale)).toEqual({ text })
      })

      it.each([
        ['it', 'Qualcosa di simile al Vaso a spirale, massimo 2,45?', { maxPriceCents: 245 }],
        ['en', 'Something similar to the spiral vase below 2.15', { maxPriceCents: 214 }],
        ['it', 'Simile al vaso che costi meno di 3', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso, budget 3', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso, budget: 3', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso, prezzo massimo: 3', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso, spesa massima 3', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso, tempo massimo: 3', { maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso che ci metta meno di 3', { maxPrintMinutes: 180 }],
        ['it', 'Qualcosa di simile al vaso per 2,45', { maxPriceCents: 245 }],
        ['it', 'Simile al vaso che costi meno di 3 e si stampi in meno di 2', { maxPrintMinutes: 120, maxPriceCents: 299 }],
        ['en', 'Something similar to the vase in under two and three quarters hours', { maxPrintMinutes: 165 }],
        ['it', 'Qualcosa di simile al vaso in massimo due, tre ore', { maxPrintMinutes: 180 }],
        ['en', 'Something similar to the vase in under two and a half hours', { maxPrintMinutes: 150 }],
        ['it', 'Simile al vaso in meno di 2 e mezza ore', { maxPrintMinutes: 150 }],
        ['it', 'Qualcosa di simile al vaso che costi poco e si stampi in meno di 3', { maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso che si stampi in meno di 2,30', { maxPrintMinutes: 150 }],
        ['en', 'Similar to the vase that costs under 3 and prints fast', { maxPriceCents: 299 }],
        ['en', 'Similar to the vase but cheaper than 3', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso che si stampi in meno di 3', { maxPrintMinutes: 180 }],
        ['en', 'Similar to the vase that prints in under 3', { maxPrintMinutes: 180 }],
      ] as const)('does not ask what the question tells: %s, %s', (locale, question, input) => {
        expect(ask(question, locale)).toEqual(found(locale, input))
      })

      it.each([
        'Simile al vaso, massimo 3 progetti',
        'Simile al vaso, sotto i 3 anni',
        'Qualcosa di simile al vaso per 3',
        'Simile al vaso, più di 3',
        'Qualcosa di simile al vaso, me ne servono 3',
        'Qualcosa di simile al vaso, me ne servono al massimo 3',
        'Ho già il vaso, ne ho 2. Qualcosa di simile?',
        'Simile al vaso, alto massimo 10',
        'Simile al vaso, altezza massima 10',
        'Simile al vaso con strati sotto 0,20',
        'Similar to the vase, rated over 4',
        'Simile al vaso, dammene 3 al massimo',
        'Similar to the vase, show me 3 max',
        'Similar to the vase, list at most 3',
        'Vorrei al massimo 3 simili al vaso',
        'Recommend up to 3 similar to the vase',
        'Something similar to the vase for kids under 3',
        'Qualcosa di simile al vaso per un bambino sotto i 3?',
        'I have the vase, I have two. Anything similar?',
        'Similar to the vase, show me at most 3',
      ])('leaves a number of something else alone: %s', (question) => {
        expect(ask(question)).toEqual(found('it', {}))
      })

      it.each([
        ['it', 'Simile al vaso sotto i 3', 'euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', '3 euro, grazie', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Il prezzo', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso, massimo 3', '€ 4', { maxPriceCents: 400 }],
        ['it', 'Simile al vaso sotto i 3', 'Ore', { maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso sotto i 3', 'Non euro, ore', { maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso sotto i 3', '3 euro e 2 ore', { maxPriceCents: 299, maxPrintMinutes: 120 }],
        ['it', 'Simile al vaso sotto i 3', '3 ore e 2 euro', { maxPriceCents: 199, maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso sotto i 3', 'Al massimo 3 euro', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso, massimo 2', '2 euro e mezzo', { maxPriceCents: 250 }],
        ['it', 'Simile al vaso sotto i 3', '2 euro e 50', { maxPriceCents: 249 }],
        ['en', 'Similar to the vase, at most 2', '2.50 euros', { maxPriceCents: 250 }],
        ['it', 'Simile al vaso sotto i 3', 'Un’ora', { maxPrintMinutes: 60 }],
        ['it', 'Simile al vaso sotto i 3', 'Mezz’ora', { maxPrintMinutes: 30 }],
        ['it', 'Simile al vaso sotto i 3', 'Un’ora e mezza', { maxPrintMinutes: 90 }],
        ['it', 'Simile al vaso sotto i 3', '2 ore e 30 minuti', { maxPrintMinutes: 150 }],
        ['it', 'Simile al vaso sotto i 3', '3h', { maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso sotto i 3', '3 euro o meno', { maxPriceCents: 300 }],
        ['it', 'Simile al vaso sotto i 3', 'Euro, per favore', { maxPriceCents: 299 }],
        ['en', 'Similar to the vase, under 3', 'Euros, thank you', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Il primo', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Entrambi', { maxPriceCents: 299, maxPrintMinutes: 180 }],
        ['it', 'Simile al vaso, 3 al massimo', '3 euro e 2 ore', { maxPriceCents: 300, maxPrintMinutes: 120 }],
        ['it', 'Simile al vaso, sotto i 3 e mezzo', 'euro', { maxPriceCents: 349 }],
        ['it', 'Simile al vaso, sotto i 3 e mezzo', 'ore', { maxPrintMinutes: 210 }],
        ['it', 'Simile al vaso sotto i 3', 'Meno di 3 euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Soldi', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Sono euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Parlo di euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Non le ore, euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Non in ore ma in euro', { maxPriceCents: 299 }],
        ['it', 'Simile al vaso sotto i 3', 'Due ore e mezza', { maxPrintMinutes: 150 }],
        ['en', 'Similar to the vase, under 3', 'less than 3 euros', { maxPriceCents: 299 }],
        ['en', 'Similar to the vase, under 3', '2 and a half hours', { maxPrintMinutes: 150 }],
        ['it', 'Simile al vaso sotto i 90', 'minuti', { maxPrintMinutes: 90 }],
        ['en', 'Similar to the vase, under 3', 'Euros', { maxPriceCents: 299 }],
        ['en', 'Similar to the vase, at most 3', '3 hours', { maxPrintMinutes: 180 }],
      ] as const)('goes on with the question: %s, %s, %s', (locale, before, reply, input) => {
        expect(talk(locale, before, reply)).toEqual(found(locale, input))
      })

      it('goes on after asking both which project and what it counts', () => {
        expect(talk('it', 'Hai qualcosa di simile, sotto i 3?', 'Il vaso')).toEqual({ text: 'Intendi 3 euro o 3 ore di stampa?' })
        expect(talk('it', 'Hai qualcosa di simile, sotto i 3?', 'Il vaso', 'euro')).toEqual(found('it', { maxPriceCents: 299 }))
        expect(talk('it', 'Qualcosa di simile sotto i 3 euro?', 'Il vaso, massimo 2', 'euro')).toEqual(found('it', { maxPriceCents: 200 }))
        expect(talk('it', 'Hai qualcosa di simile?', 'Il vaso, sotto i 3', 'ore')).toEqual(found('it', { maxPrintMinutes: 180 }))
      })

      it('asks again when the reply does not choose', () => {
        expect(talk('it', 'Simile al vaso sotto i 3', '3 euro o 3 ore')).toEqual({ text: 'Intendi 3 euro o 3 ore di stampa?' })
        expect(talk('it', 'Simile al vaso sotto i 3', '3 euro o 3 ore', 'ore')).toEqual(found('it', { maxPrintMinutes: 180 }))
      })

      it('takes another question for what it is', () => {
        expect(talk('it', 'Simile al vaso sotto i 3', 'Quanto costa la trottola in euro?')).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'it' } }] })
        expect(talk('it', 'Simile al vaso sotto i 3', 'Il mio ultimo ordine')).toEqual({ toolCalls: [{ name: 'read_orders', input: { locale: 'it' } }] })
      })
    })

    describe('and costs less than it (#281)', () => {
      it.each([
        ['it', 'Qualcosa di più economico del Vaso a spirale?', {}],
        ['it', 'Qualcosa di più economico del vaso', {}],
        ['it', 'Che cosa costa meno del vaso?', {}],
        ['it', 'Qualcosa di più economico del vaso, ma non il razzo?', {}],
        ['it', 'Vorrei qualcosa di meno caro del vaso, in meno di 3 ore', { maxPrintMinutes: 180 }],
        ['it', 'Il vaso costa troppo, hai di meglio?', {}],
        ['it', 'Il vaso è troppo caro, c’è altro?', {}],
        ['it', 'Il vaso costa troppo, hai qualcosa di più economico?', {}],
        ['it', 'Il vaso è troppo caro, ne hai uno più economico?', {}],
        ['it', 'Il vaso costa troppo, c’è qualcosa che costa meno?', {}],
        ['en', 'The vase is too expensive, anything cheaper?', {}],
        ['en', 'The vase is too expensive, do you have a cheaper one?', {}],
        ['en', 'Something cheaper than the spiral vase?', {}],
        ['en', 'What costs less than the vase?', {}],
        ['en', 'The vase is too expensive, anything else?', {}],
      ] as const)('%s, %s', (locale, question, input) => {
        expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale, cheaper: true, likeId: 'vaso-a-spirale', ...input } }] })
      })

      it.each([
        ['it', 'Il razzo è più economico del vaso?'],
        ['it', 'Il paralume costa meno del vaso?'],
        ['it', 'Quanto è più economico del vaso?'],
        ['it', 'Il vaso è caro, c’è in un altro colore?'],
        ['it', 'Il vaso costa troppo'],
        ['en', 'Is the rocket cheaper than the vase?'],
      ] as const)('is not asked for with «%s, %s»', (locale, question) => {
        expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale } }] })
      })
    })

    describe('when the next question goes on (#282)', () => {
      it.each([
        ['it', ['Hai qualcosa di simile al vaso?', 'E più economico?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'Ma che costi meno di 3 euro'], { maxPriceCents: 299 }],
        ['it', ['Hai qualcosa di simile al vaso?', 'E in meno di 3 ore?'], { maxPrintMinutes: 180 }],
        ['it', ['Hai qualcosa di simile al vaso?', 'E più economico?', 'E in meno di 3 ore?'], { cheaper: true, maxPrintMinutes: 180 }],
        ['it', ['Hai qualcosa di simile?', 'Il vaso', 'E più economico?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'E più economico?', 'E in meno di 3 ore?', 'E in meno di 2 ore?', 'E più economico?'], { cheaper: true, maxPrintMinutes: 120 }],
        ['it', ['Hai qualcosa di simile al vaso sotto i 4 euro?', 'E sotto i 3 euro?', 'E in meno di 3 ore?'], { maxPriceCents: 299, maxPrintMinutes: 180 }],
        ['it', ['Hai qualcosa di simile al vaso?', 'E sotto i 3?', 'euro'], { maxPriceCents: 299 }],
        ['en', ['Anything similar to the vase?', 'And cheaper?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'Hai qualcosa di più economico?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'Qualcosa che costa meno?'], { cheaper: true }],
        ['en', ['Anything similar to the vase?', 'Anything cheaper?'], { cheaper: true }],
        ['en', ['Anything similar to the vase?', 'Do you have anything cheaper?'], { cheaper: true }],
        ['en', ['Anything similar to the vase?', 'Can you show me something less expensive?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'Mi mostri qualcosa di meno caro?'], { cheaper: true }],
        ['it', ['Hai qualcosa di simile al vaso?', 'Vorrei qualcosa di più economico, grazie'], { cheaper: true }],
      ] as const)('%s, %j', (locale, said, input) => {
        expect(talk(locale, ...said)).toEqual(found(locale, input))
      })

      it('goes on from the project chosen in the reply, not from the one of the question, no longer on sale', () => {
        const messages = [
          ['user', 'Hai qualcosa di simile al razzo?'],
          ['assistant', 'A quale progetto deve somigliare? Dimmi il nome, per esempio Vaso a spirale.'],
          ['user', 'Il vaso'],
          ['assistant', 'I più simili sono Paralume a coste e Portapenne esagonale.'],
          ['user', 'E più economico?'],
        ].map(([role, text]) => ({ role, text }))
        expect(answer({ ...request('E più economico?'), messages } as unknown as MockModelRequest)).toEqual(found('it', { cheaper: true }))
      })

      it('takes another question for what it is', () => {
        const hello = answer(request('Ciao'))
        expect(talk('it', 'Quanto costa il vaso?', 'E più economico?')).toEqual(hello)
        expect(talk('it', 'Hai qualcosa di simile al vaso?', 'Grazie')).toEqual(hello)
        expect(talk('it', 'Hai qualcosa di simile al vaso?', 'C’è qualcosa sotto i 3 euro?')).toEqual(hello)
        for (const [locale, similar, another] of [
          ['it', 'Hai qualcosa di simile al vaso?', 'Hai qualcosa che si stampi in meno di un’ora?'],
          ['it', 'Hai qualcosa di simile al vaso?', 'Qualcosa in meno di un’ora?'],
          ['en', 'Anything similar to the vase?', 'Is there anything under an hour?'],
          ['en', 'Anything similar to the vase?', 'Do you have something under an hour?'],
          ['it', 'Hai qualcosa di simile al vaso?', 'Vorrei qualcosa in meno di un’ora'],
        ] as const) expect(talk(locale, similar, another)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale, maxPrintMinutes: 60 } }] })
        expect(talk('it', 'Hai qualcosa di simile al vaso?', 'Che cosa si stampa in meno di un’ora?')).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'it', maxPrintMinutes: 60 } }] })
        expect(talk('it', 'Hai qualcosa di simile al vaso?', 'Il mio ultimo ordine')).toEqual({ toolCalls: [{ name: 'read_orders', input: { locale: 'it' } }] })
      })
    })

    it.each([
      ['it', 'Qualcosa come il Vaso a spirale ma più economico', { cheaper: true }],
      ['it', 'Hai altro come il vaso?', {}],
      ['it', 'Un progetto come il vaso ma più piccolo', {}],
      ['it', 'Come il vaso, ma più economico', { cheaper: true }],
      ['it', 'Qualcosa come Vaso a spirale ma più economico', { cheaper: true }],
      ['it', 'C’è una cosa come il vaso ma più economica?', { cheaper: true }],
      ['it', 'Qualcosa di più economico come il vaso', { cheaper: true }],
      ['it', 'Mi consigli qualcosa come il Vaso a spirale ma più economico?', { cheaper: true }],
      ['it', 'Vorrei stampare qualcosa come il vaso ma più economico', { cheaper: true }],
      ['it', 'Vorrei qualcosa che sia come il vaso ma più economico', { cheaper: true }],
      ['it', 'Ce n’è una come il vaso ma più economica?', { cheaper: true }],
      ['it', 'Mi piace la trottola. Hai qualcosa come il vaso?', {}],
    ] as const)('takes «come» for similar (#276): %s, %s', (locale, question, input) => {
      expect(ask(question, locale)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale, likeId: VASE, ...input } }] })
    })

    it.each(['Com’è il vaso?', 'Come si stampa il vaso?', 'Come è fatto il vaso?', 'Come lo stampo il vaso, ma senza supporti?', 'La trottola è un progetto facile come il vaso?', 'Quanto costa un progetto come il vaso?', 'Quanto ci mette un oggetto come il vaso?', 'In quanto tempo si stampa un oggetto come il vaso?', 'E quanto costa un progetto come il vaso?', 'Posso stampare un oggetto come il vaso senza supporti?', 'A cosa serve un oggetto come il vaso?', 'Cosa mi consigli come vaso?', 'Un progetto come il vaso quanto costa?', 'Un oggetto come il vaso in quanto tempo si stampa?', 'Come il vaso va bene, ma quanto costa?', 'Cosa avete come vaso?', 'Cerco qualcosa come un vaso'])('and not when it asks how: %s', (question) => {
      expect(ask(question)).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'it' } }] })
    })

    it.each(['Has the vase been bought by many?', 'Was the vase bought by many?', 'Has the vase been bought a lot?', 'Has the vase been bought by a few?', 'Has the vase been bought by so many?', 'Has the vase been bought many times?', 'Have many bought the vase?', 'Have many already bought the vase?'])('takes what many bought for others’ purchases (#274): %s', (question) => {
      expect(ask(question, 'en')).toEqual({ toolCalls: [{ name: 'find_projects', input: { locale: 'en' } }] })
    })

    it.each(['Have I bought the vase a lot?', 'Have I bought the vase many times?', 'How many have I ordered?', 'How many purchased designs do I have?', 'List purchased designs by most recent', 'Was my vase ordered by many days ago?'])('and one’s own purchases for orders: %s', (question) => {
      expect(ask(question, 'en')).toEqual({ toolCalls: [{ name: 'read_orders', input: { locale: 'en' } }] })
    })

    it('says which cost less, or that none does', () => {
      const [rocket, holder] = similar('it', VASE).slice(1) as [PlainProject, PlainProject]
      expect(ask('Simile al vaso ma più economico', 'it', [rocket, holder]).text).toBe('I più simili che costano meno sono Razzo da scrivania e Portapenne esagonale.')
      expect(ask('Simile al vaso sotto i 2,30 euro', 'it', [rocket]).text).toBe('Il più simile entro quel prezzo è Razzo da scrivania.')
      expect(ask('Simile alla trottola ma più economico', 'it', []).text).toBe('Nessun progetto simile costa meno di quello.')
      expect(ask('Similar to the spinning top, under €0.30 and in under an hour', 'en', []).text).toBe('No similar design costs less than €0.30 and prints in 1 hour or less.')
      expect(ask('Simile alla trottola ma più economico, sotto i 2 euro', 'it', []).text).toMatch(/^Nessun progetto simile costa meno di quello e meno di 2,00.€\.$/)
      expect(ask('Simile alla trottola, al massimo 30 centesimi', 'it', []).text).toMatch(/^Nessun progetto simile costa 0,30.€ o meno\.$/)
    })

    it('says their names in the order they come, with the card of each', () => {
      const three = ask('Hai qualcosa di simile al vaso?', 'it', similar('it', VASE))
      expect(three.text).toBe('I più simili sono Paralume a coste, Razzo da scrivania e Portapenne esagonale.')
      expect(three.toolCalls).toEqual(['paralume-a-coste', 'razzo-da-scrivania', 'portapenne-esagonale'].map((id) => ({ name: 'show_project', input: { locale: 'it', id } })))
      expect(ask('Anything similar to the gear?', 'en', similar('en', GEAR)).text).toBe('The most similar is Knurled knob.')
    })

    it('leaves out the one not wanted', () => {
      expect(ask('Mi piace il vaso, hai qualcosa di simile ma non il razzo?', 'it', similar('it', VASE)).text).toBe('I più simili sono Paralume a coste e Portapenne esagonale.')
    })

    it.each([
      ['it', 'C’è un’alternativa alla carta per pagare il vaso?'],
      ['en', 'Is there an alternative way to pay for the vase?'],
      ['en', 'Is there anything like a discount for the vase?'],
      ['it', 'Posso pagare il vaso con PayPal o simili?'],
      ['it', 'Compra quello che comprano gli altri'],
      ['it', 'Che cosa riceve chi compra il vaso?'],
      ['en', 'How do customers buy the vase?'],
      ['en', 'What can people buy here?'],
      ['en', 'Which one would you buy for someone who loves chess?'],
      ['it', 'Con che carta si compra?'],
      ['en', 'What to buy for people who love chess?'],
      ['en', 'Can you buy what other customers bought?'],
    ] as const)('still says where one pays: %s, %s', (locale, question) => {
      expect(ask(question, locale).text).toContain('](/cart)')
    })

    it('says when there are none, or none that fast', () => {
      expect(ask('Hai qualcosa di simile al vaso?', 'it', [])).toEqual({ text: 'Non ho progetti simili a quello.' })
      expect(ask('Qualcosa di simile al vaso in meno di un’ora?', 'it', [])).toEqual({ text: 'Nessun progetto simile si stampa in 1 ora o meno.' })
    })

    it.each([
      ['it', 'Fammi vedere progetti simili', 'A quale progetto deve somigliare?'],
      ['it', 'Hai qualcosa di simile a un divano?', 'A quale progetto deve somigliare?'],
      ['en', 'Show me similar designs', 'Similar to which design?'],
    ] as const)('asks which project when none is named: %s, %s', (locale, question, start) => {
      const { text, toolCalls } = ask(question, locale)
      expect(toolCalls).toBeUndefined()
      expect(text).toContain(start)
    })

    it.each([
      ['en', 'Something like a toy for my child', 'I recommend Spinning top'],
      ['en', 'I want something like a lamp for my home', 'I recommend Spiral vase'],
      ['it', 'Un’alternativa per la scrivania', 'Ti consiglio Portapenne esagonale'],
    ] as const)('still gives advice for «%s, %s»', (locale, question, start) => {
      const all = listProducts(database, locale).map((product) => plainProject(locale, product))
      expect(ask(question, locale, all).text).toMatch(new RegExp(`^${start}`))
    })

    it.each(['I would like the vase', 'What does the vase look like?', 'Do people like the vase?'])('does not take «%s» for it', (question) => {
      expect(ask(question, 'en').toolCalls).toEqual([{ name: 'find_projects', input: { locale: 'en', maxPrintMinutes: undefined } }])
    })
  })

  describe('with words the earlier questions did not have', () => {
    const rated = (locale: 'it' | 'en') => projects(locale).map((project) => ({ ...project, rating: { average: '4,5', reviews: 2 } }))

    it.each([
      // #300: someone to talk to is not someone who bought.
      ['Il vaso comprato ieri è arrivato rotto, posso parlare con qualcuno?', 'it'],
      ['Il vaso ordinato ieri è rotto, posso scrivere a qualcuno?', 'it'],
      ['The vase bought yesterday is broken, can I speak with someone?', 'en'],
      ['Il vaso comprato ieri è arrivato rotto, c’è qualcuno con cui parlare?', 'it'],
      ['Il vaso comprato ieri è rotto, posso contattare qualcuno?', 'it'],
      ['Il vaso comprato ieri è rotto, posso chattare con qualcuno?', 'it'],
      ['Il vaso comprato ieri è rotto, posso mettermi in contatto con qualcuno?', 'it'],
      ['The vase bought yesterday is broken, can someone call me?', 'en'],
      ['The vase bought yesterday is broken, can I speak directly with someone?', 'en'],
      ['The vase bought yesterday is broken, can I get in touch with someone?', 'en'],
      ['Il vaso comprato ieri è arrivato rotto, non riesco a parlare con nessuno', 'it'],
      ['Mostrami gli ordini degli altri anni', 'it'],
      ['Gli ordini quanto fanno in totale?', 'it'],
      ['Gli ordini che fine hanno fatto?', 'it'],
      ['Gli altri ordini hanno lo stesso stato?', 'it'],
      ['Gli ordini fanno tutti parte dello stesso pacco?', 'it'],
      ['Gli altri acquisti con il vaso hanno lo stesso totale?', 'it'],
      ['Quali ordini fanno scattare lo sconto?', 'it'],
      ['Quali ordini mi hanno fatto avere lo sconto?', 'it'],
      ['Il vaso comprato ieri è arrivato rotto, posso parlare con qualcuno di voi?', 'it'],
      ['Il vaso comprato ieri è arrivato rotto, posso parlare con qualcuno che possa aiutarmi?', 'it'],
      ['Posso parlare con qualcuno del vaso che ho comprato ieri?', 'it'],
      ['The vase bought yesterday is broken, can I speak with someone who can help?', 'en'],
      ['Can I talk to someone about the vase that I bought yesterday?', 'en'],
      ['Mostrami gli acquisti degli altri mesi', 'it'],
      ['The vase bought yesterday is broken, is there anyone I can talk to?', 'en'],
      ['The vase bought yesterday is broken, is there someone to talk to?', 'en'],
      ['The vase bought yesterday is broken, can I talk about it with someone?', 'en'],
      ['The vase bought yesterday is broken, can I talk about the problem with someone?', 'en'],
      ['Il vaso comprato ieri è rotto, posso parlare del vaso a spirale con qualcuno?', 'it'],
      // Nor are one's own purchases those of others.
      ['Quali acquisti ho fatto insieme al vaso?', 'it'],
      ['Quali acquisti ho fatto?', 'it'],
      ['What purchases did I make?', 'en'],
      ['Quali ordini hanno lo sconto?', 'it'],
    ])('reads the orders for «%s»', (question, locale) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'read_orders' }] })
    })

    it.each([
      // #301
      ['Quali acquisti hanno fatto gli altri con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Che acquisti fanno di solito gli altri insieme al vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Gli altri quali acquisti hanno fatto con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Quali acquisti hanno fatto con il vaso gli altri?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Quali ordini con il vaso hanno fatto gli altri?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Quali acquisti sono stati fatti dagli altri con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Quali acquisti hanno fatto gli utenti con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['What orders were placed by others with the vase?', 'en', 'I can’t see what others bought'],
      ['What purchases with the vase did others make?', 'en', 'I can’t see what others bought'],
      ['Che acquisti fanno gli altri insieme al vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Gli acquisti degli altri clienti con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Quali ordini hanno fatto gli altri con il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['What orders do people place with the vase?', 'en', 'what others bought'],
      ['Posso parlare con qualcuno che ha comprato il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      ['Posso parlare con qualcuno che di recente ha comprato il vaso?', 'it', 'Che cosa hanno comprato gli altri'],
      // #304
      ['What have people written about the vase?', 'en', 'what people say'],
      ['What did people write about the vase?', 'en', 'what people say'],
      ['What has been written about the vase?', 'en', 'what people say'],
      ['Che cosa scrive la gente del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato scritto del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Qualcuno ha scritto qualcosa del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa ha scritto chi ha comprato il vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrive chi ha comprato il vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato scritto sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono le persone sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono gli utenti sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono le persone che hanno comprato il vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Del vaso che cosa scrivono le persone?', 'it', 'Che cosa ne dicono le persone'],
      ['Sul vaso che cosa scrivono le persone?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono gli altri clienti sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Del vaso che cosa è stato scritto?', 'it', 'Che cosa ne dicono le persone'],
      ['Del vaso cosa si scrive?', 'it', 'Che cosa ne dicono le persone'],
      ['Cosa scrive del vaso la gente?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrive del vaso chi lo ha comprato?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa ha detto la gente del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa si è scritto del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato detto del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa viene scritto del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa c’è scritto del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Qualcuno scrive del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['What has been said about the vase?', 'en', 'what people say'],
      ['Che cosa è stato scritto dai clienti sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato scritto riguardo al vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Qualcuno ha detto qualcosa del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['What has been written by customers about the vase?', 'en', 'what people say'],
      ['Del vaso qualcuno ha scritto qualcosa?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato scritto finora sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['About the vase, has anyone written anything?', 'en', 'what people say'],
      ['What has been written so far about the vase?', 'en', 'what people say'],
      ['Che cosa scrive la gente del prezzo del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono in genere del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['What have people written about the price of the vase?', 'en', 'what people say'],
      ['What have people written on the vase’s page?', 'en', 'what people say'],
      ['Che cosa scrive un cliente del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono in merito al vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scrivono della qualità e del prezzo del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['What have people written about the vase’s price?', 'en', 'what people say'],
      ['What have people written about the quality and price of the vase?', 'en', 'what people say'],
      ['Che cose sono state scritte sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Quali cose ha scritto la gente del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Mi dici quello che scrivono del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa stanno scrivendo le persone del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa stanno dicendo le persone del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Qualcuno ha scritto due parole sul vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa è stato scritto del vaso e quanto costa?', 'it', 'Che cosa ne dicono le persone'],
      ['Che cosa scriveva la gente del vaso?', 'it', 'Che cosa ne dicono le persone'],
      ['What have people written about how much the vase costs?', 'en', 'what people say'],
      ['Del vaso che cosa scrivono al riguardo?', 'it', 'Che cosa ne dicono le persone'],
      ['Has anyone written a few words about the vase?', 'en', 'what people say'],
      ['Who wrote about the vase?', 'en', 'what people say'],
      ['About the vase, what have people written?', 'en', 'what people say'],
    ])('sends to the page for «%s»', (question, locale, words) => {
      expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'find_projects' }] })
      expect(ask(question, locale, rated(locale as 'it' | 'en')).text).toContain(words)
    })

    it.each([
      // #302
      ['Simile al vaso in meno di quaranta minuti', 'it', 40],
      ['Simile al vaso in meno di due minuti', 'it', 2],
      ['Similar to the vase in under one minute', 'en', 1],
      ['Simile al vaso in due minuti', 'it', 2],
      ['Similar to the vase in under forty minutes', 'en', 40],
      ['Simile al vaso in quarantacinque minuti', 'it', 45],
      ['Similar to the vase in forty-five minutes', 'en', 45],
      ['Similar to the vase in forty five minutes', 'en', 45],
      ['Simile al vaso in ventotto minuti', 'it', 28],
      ['Simile al vaso in quindici minuti', 'it', 15],
      ['Similar to the vase in under forty mins', 'en', 40],
      ['Similar to the vase in under twenty-four hours', 'en', 1440],
      ['Simile al vaso in meno di dodici ore', 'it', 720],
      ['Simile al vaso in meno di tre ore', 'it', 180],
      ['Simile al vaso in trentatré minuti', 'it', 33],
      ['Simile al vaso in ventun minuti', 'it', 21],
      ['Simile al vaso fino a dodici ore', 'it', 720],
      ['Simile al vaso in cento minuti', 'it', 100],
      ['Simile al vaso in centoventi minuti', 'it', 120],
      ['Simile al vaso in meno di duecento minuti', 'it', 200],
      ['Simile al vaso in duecentoventi minuti', 'it', 220],
      ['Simile al vaso in centottanta minuti', 'it', 180],
      ['Similar to the vase in under one hundred and twenty minutes', 'en', 120],
      ['Similar to the vase in under a hundred minutes', 'en', 100],
      ['Similar to the vase in under two hundred and twenty minutes', 'en', 220],
      ['Simile al vaso in un’ora e venti minuti', 'it', 80],
      ['Simile al vaso in due ore e quaranta', 'it', 160],
      ['Simile al vaso sotto le dodici ore', 'it', 720],
      ['Similar to the vase below twelve hours', 'en', 720],
      // #303
      ['Anything else like the vase?', 'en', undefined],
      ['Something else like the vase', 'en', undefined],
      ['Do you have others like the vase?', 'en', undefined],
      ['What else is like the vase?', 'en', undefined],
      ['What other designs are like the vase?', 'en', undefined],
      ['What others are like the vase?', 'en', undefined],
      ['Others like the vase?', 'en', undefined],
      ['I love the vase, any designs like it?', 'en', undefined],
      ['I love the vase, any designs like it with no supports?', 'en', undefined],
      ['I love the vase, any designs like it within 2 hours?', 'en', 120],
      ['I love the vase, do you have ones like the vase?', 'en', undefined],
      ['I love the vase, anything else like it?', 'en', undefined],
      ['The vase is nice, do you have other projects like that?', 'en', undefined],
      ['Do you have anything that looks like the vase?', 'en', undefined],
    ])('looks for what is similar for «%s»', (question, locale, maxPrintMinutes) => {
      const [call] = ask(question, locale).toolCalls ?? []
      expect(call).toMatchObject({ name: 'find_projects', input: { likeId: 'vaso-a-spirale' } })
      expect((call?.input as { maxPrintMinutes?: number }).maxPrintMinutes).toBe(maxPrintMinutes)
    })

    it.each([['Posso chiedere se qualcuno ha comprato il vaso?', 'it'], ['Posso chiedere a qualcuno se di recente ha comprato il vaso?', 'it'], ['Can I talk to someone who last week bought the vase?', 'en'], ['Hai sentito se qualcuno ha comprato il vaso?', 'it'], ['Posso chiedere a qualcuno se ha comprato il vaso?', 'it'], ['Can I ask someone if they bought the vase?', 'en'], ['C’è qualcuno con cui parlare che ha comprato il vaso?', 'it'], ['Is there someone to talk to who bought the vase?', 'en'], ['Can I ask if someone bought the vase?', 'en']])(
      'does not take «%s» for a purchase of who asks',
      (question, locale) => expect(ask(question, locale)).toMatchObject({ toolCalls: [{ name: 'find_projects' }] }),
    )

    it.each([['Do you have five minutes to help me choose a gift?', 'en'], ['Hai cinque minuti da dedicarmi? Cerco un regalo', 'it']])('takes no print time from «%s»', (question, locale) => {
      const [call] = ask(question, locale).toolCalls ?? []
      expect(call?.name).toBe('find_projects')
      expect((call?.input as { maxPrintMinutes?: number }).maxPrintMinutes).toBeUndefined()
    })

    it.each([
      // #300
      ['Il vaso comprato ieri è arrivato rotto, mi può aiutare qualcuno?', 'it', 'read_orders'],
      ['Il vaso comprato ieri è rotto e non mi aiuta nessuno', 'it', 'read_orders'],
      ['Mi può aiutare qualcuno con il vaso comprato ieri?', 'it', 'read_orders'],
      ['The vase bought yesterday is broken and nobody answers', 'en', 'read_orders'],
      ['C’è qualcuno che ha comprato il vaso e può aiutarmi?', 'it', 'find_projects'],
      ['C’è qualcuno, magari in Italia, che ha comprato il vaso?', 'it', 'find_projects'],
      ['Il vaso non l’ha comprato nessuno?', 'it', 'find_projects'],
      ['Sai se il vaso è stato comprato da qualcuno?', 'it', 'find_projects'],
      ['Can someone who bought the vase help me?', 'en', 'find_projects'],
      ['Il vaso comprato ieri è arrivato rotto, posso parlare con qualcun altro?', 'it', 'read_orders'],
      ['Qualcun altro ha comprato il vaso?', 'it', 'find_projects'],
      ['Has anyone in Italy bought the vase?', 'en', 'find_projects'],
      ['Has someone in the last week bought the vase?', 'en', 'find_projects'],
      // #301
      ['Quali acquisti hanno fatto gli altri acquirenti con il vaso?', 'it', 'find_projects'],
      ['Quali acquisti hanno fatto gli acquirenti del vaso?', 'it', 'find_projects'],
      ['Quali acquisti fa la maggior parte delle persone con il vaso?', 'it', 'find_projects'],
      ['Quali acquisti ha fatto qualcun altro con il vaso?', 'it', 'find_projects'],
      ['Quali sono gli acquisti più frequenti degli altri con il vaso?', 'it', 'find_projects'],
      ['What are the most common purchases of others with the vase?', 'en', 'find_projects'],
      ['Quali acquisti hanno fatto quelli che hanno comprato il vaso?', 'it', 'find_projects'],
      ['What purchases did the ones who bought the vase make?', 'en', 'find_projects'],
      ['Quali acquisti fa di solito chi compra il vaso?', 'it', 'find_projects'],
      ['What purchases do those who buy the vase make?', 'en', 'find_projects'],
    ])('tells who helps from who buys in «%s»', (question, locale, tool) => expect(ask(question, locale).toolCalls?.[0]?.name).toBe(tool))

    it.each(['Does anyone else like the vase?', 'Would some others like the vase?', 'Does no one like the vase?', 'What is the vase like?', 'What is the vase print like?', 'What does the vase design look like?', 'What does the vase design look like in blue?', 'Does the vase print look like the photo?', 'Does the vase print like the photo?', 'Does the vase print like this picture?'])('looks for nothing similar for «%s»', (question) =>
      expect(ask(question, 'en').toolCalls?.[0]?.input).not.toHaveProperty('likeId'),
    )

    it.each([['What is written on the vase?', 'en'], ['Can someone write my name on the vase?', 'en'], ['È stato scritto il nome sul vaso?', 'it'], ['Le persone scrivono il nome sul vaso?', 'it'], ['Un vaso per persone che scrivono', 'it'], ['A vase for people who write', 'en'], ['Can someone write the name of my son on the vase?', 'en'], ['Un amico mi ha detto del vaso', 'it'], ['Il nome viene scritto sul vaso?', 'it'], ['Is anything written inside the vase?', 'en'], ['Vorrei che sul vaso fosse scritto Anna', 'it'], ['È scritto da qualche parte quante persone hanno comprato il vaso?', 'it'], ['Is it written anywhere how many people bought the vase?', 'en'], ['Che scritta c’è sul vaso?', 'it'], ['Is the vase good for a writing desk?', 'en'], ['Un vaso per mia figlia che scrive molto', 'it'], ['A vase for my son who writes a lot', 'en'], ['Che cosa è scritto sul vaso?', 'it'], ['Un amico mi ha scritto del vaso', 'it'], ['My daughter writes a lot, is the vase good for her?', 'en'], ['Dov’è scritto che cosa hanno comprato gli altri con il vaso?', 'it'], ['Who wrote the description of the vase?', 'en'], ['Mia moglie ha detto che il vaso è di plastica, è vero?', 'it'], ['Mi è stato detto che il vaso si stampa in meno di 5 ore, è vero?', 'it'], ['Mia moglie ha detto di comprare il vaso', 'it'], ['Che cosa c’è scritto sul vaso?', 'it'], ['Someone wrote to me about the vase', 'en']])(
      'does not take «%s» for a question about reviews',
      (question, locale) => expect(ask(question, locale, rated(locale as 'it' | 'en')).text).not.toMatch(/people say|ne dicono/),
    )

    it('leaves the other numbers and questions as they were', () => {
      for (const moment of ['Hai cinque minuti?', 'Hai solo cinque minuti?', 'Hai cinque minuti liberi?']) expect(ask(moment, 'it').toolCalls).toBeUndefined()
      expect(ask('Do you have forty-five minute prints?', 'en')).toMatchObject({ toolCalls: [{ input: { maxPrintMinutes: 45 } }] })
      expect(ask('Ingranaggio a sedici denti', 'it', projects('it')).text).toContain('Ingranaggio a sedici denti costa')
      expect(ask('Hai due minuti?').text).toContain('Che cosa cerchi?')
      expect(ask('Do others like the vase?', 'en').toolCalls?.[0]?.input).not.toHaveProperty('likeId')
    })
  })

  it('says when nothing prints that fast', () => {
    expect(ask('Qualcosa da stampare in 1 minuto', 'it', []).text).toBe('Nessun progetto si stampa in 1 minuto o meno.')
  })
})
