import { defineAgent } from 'eve'
import { mockModel } from 'eve/evals'
import { answer } from './lib/program'

export default defineAgent({
  // A fixed program in place of a language model: the shop needs no key and costs nothing to run, and in CI it gives
  // the same answer every time. Everything around it is real: tools, session, database. To use a language model, put
  // its id here; instructions.md is already written for one.
  model: mockModel({ provider: 'mini-shop', modelId: 'fixed-answers', respond: answer }),
  modelContextWindowTokens: 100_000,
  // eve would add a shell, a file system and the web. This assistant reads the shop, nothing else.
  defaultTools: false,
  build: { externalDependencies: ['better-sqlite3'] },
})
