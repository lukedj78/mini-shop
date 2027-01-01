#!/usr/bin/env node
// What the assistant answered before and what it answers now, for every question of evals/questions/: it prints only
// those whose answer changed. No key and no network: the assistant is a program.
//
//   pnpm compare:assistant                    develop against this folder, uncommitted changes included
//   pnpm compare:assistant <before> [<after>] each one a commit, a branch or a folder with the project in it
//
// It changes nothing and passes no judgement: whoever launched it reads each difference.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const QUESTIONS = path.join(HERE, 'evals/questions')
const PROGRAM = 'agent/lib/program.ts'
const [before = 'origin/develop', after = HERE] = process.argv.slice(2)

const made = []
process.on('exit', () => made.forEach((folder) => rmSync(folder, { recursive: true, force: true })))

const git = (args, options) => execFileSync('git', args, { cwd: HERE, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe'], ...options })

/** The folder with that version in it. A commit is written in a temporary one. */
function folderOf(version) {
  if (existsSync(path.join(version, PROGRAM))) return path.resolve(version)
  const folder = mkdtempSync(path.join(tmpdir(), 'compare-answers-'))
  made.push(folder)
  try {
    const commit = git(['rev-parse', '--verify', '--end-of-options', `${version}^{commit}`]).toString().trim()
    execFileSync('tar', ['-x', '-C', folder], { input: git(['archive', commit, 'agent', 'lib', 'i18n', 'messages']) })
  } catch {
    console.error(`${version}: neither a folder with ${PROGRAM} nor a commit of this repository`)
    process.exit(2)
  }
  return folder
}

const versions = [folderOf(before), folderOf(after)]

// Node reads TypeScript by itself, but not the project's short imports: `./numbers`, and `@/…` from the top of its own version.
const isFile = (file) => statSync(file, { throwIfNoEntry: false })?.isFile()
registerHooks({
  resolve(specifier, context, next) {
    const from = context.parentURL?.startsWith('file:') ? fileURLToPath(context.parentURL) : ''
    const root = versions.find((folder) => from.startsWith(folder + path.sep)) ?? HERE
    const wanted = specifier.startsWith('@/') ? path.join(root, specifier.slice(2)) : /^\.\.?\//.test(specifier) ? path.resolve(path.dirname(from), specifier) : undefined
    const found = wanted && [wanted, `${wanted}.ts`, `${wanted}.tsx`, path.join(wanted, 'index.ts')].find(isFile)
    if (found && !from.includes(`${path.sep}node_modules${path.sep}`)) return { ...next(pathToFileURL(found).href, context), format: found.endsWith('.ts') ? 'module-typescript' : undefined }
    // Said here, or Node warns that package.json does not say it.
    if (specifier.startsWith('file:') && specifier.endsWith('.ts')) return { ...next(specifier, context), format: 'module-typescript' }
    // The packages are those of this folder, also for a version written elsewhere.
    return next(specifier, root === HERE ? context : { ...context, parentURL: import.meta.url })
  },
})

const [was, now] = await Promise.all(versions.map(async (folder) => (await import(pathToFileURL(path.join(folder, PROGRAM)).href)).answer))

// Whatever the two versions ask a tool, they get the same things: every project, two of them with reviews, and one order.
const { PRODUCTS } = await import('@/lib/db/seed')
const results = (locale) => ({
  find_projects: {
    projects: PRODUCTS.map((row, index) => ({
      id: row.id,
      name: locale === 'it' ? row.nameIt : row.nameEn,
      description: locale === 'it' ? row.descriptionIt : row.descriptionEn,
      printMinutes: row.printMinutes,
      price: `${row.priceCents / 100} €`,
      rating: index < 2 ? { average: String(5 - index), reviews: index + 1 } : null,
      path: `/projects/${row.id}`,
    })),
  },
  read_orders: {
    signedIn: true,
    orders: [{ number: 1001, date: '1/1', status: 'confirmed', total: '1 €', discount: null, projects: [{ name: 'A', copies: 1 }], path: '/orders/1001' }],
  },
})

/** What the person gets: the tool that is asked, with what, and the text written with its result. */
function reply(answer, locale, question) {
  const messages = [{ role: 'user', text: `{"locale": "${locale}"}` }, { role: 'user', text: question }]
  const ask = (more, toolResults) => answer({ messages: [...messages, ...more], userMessages: [question], lastUserMessage: question, userMessageCount: 1, tools: [], toolResults })
  const written = ({ text, toolCalls = [] }) => [...(text ? [text] : []), ...toolCalls.map(({ name, input }) => `${name} ${JSON.stringify(input)}`)]
  const first = ask([], [])
  const output = results(locale)[first.toolCalls?.[0]?.name]
  const then = output ? written(ask([{ role: 'tool', text: '' }], [{ name: first.toolCalls[0].name, id: 'call', isError: false, output }])) : []
  return [...written(first), ...then].join(' | ').replace(/\s+/g, ' ')
}

let asked = 0
let changed = 0
for (const file of readdirSync(QUESTIONS).sort()) {
  const locale = path.basename(file, '.txt')
  for (const question of readFileSync(path.join(QUESTIONS, file), 'utf8').split('\n').filter(Boolean)) {
    asked += 1
    const [old, latest] = [was, now].map((answer) => reply(answer, locale, question))
    if (old === latest) continue
    changed += 1
    console.log(`${locale}  ${question}\n  before: ${old}\n  after:  ${latest}\n`)
  }
}
console.log(`${asked} questions, ${changed} with another answer`)
