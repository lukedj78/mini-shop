import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const compare = (...versions: string[]) => execFileSync(process.execPath, ['scripts/compare-answers.mjs', ...versions], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

describe('comparing the answers of two versions of the assistant', () => {
  let copy: string
  beforeEach(() => {
    copy = mkdtempSync(path.join(tmpdir(), 'assistant-'))
    cpSync('agent/lib', path.join(copy, 'agent/lib'), { recursive: true })
  })
  afterEach(() => rmSync(copy, { recursive: true }))

  it('finds nothing between two that are the same', () => {
    expect(compare('.', copy)).toMatch(/^\d{4} questions, 0 with another answer\n$/)
  })

  it('prints only the questions that a changed word touches, with both answers', () => {
    const program = path.join(copy, 'agent/lib/program.ts')
    const read = readFileSync(program, 'utf8')
    const changed = read.replaceAll('mezz', 'zzmezz')
    expect(changed).not.toBe(read)
    writeFileSync(program, changed)
    const said = compare('.', copy)
    const questions = [...said.matchAll(/^(?:it|en) {2}(.+)\n {2}before: .+\n {2}after: .+$/gm)].map(([, question]) => question)
    expect(questions.length).toBeGreaterThan(0)
    expect(questions.filter((question) => !/mezz/i.test(question!))).toEqual([])
    expect(said).toContain(`questions, ${questions.length} with another answer`)
  })
})
