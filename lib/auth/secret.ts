import 'server-only'
import { randomBytes } from 'node:crypto'
import { existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { env } from '@/lib/env'

/** The secret from the environment, or one made the first time and kept beside the database: no two copies of the shop share it. */
export function authSecret() {
  if (env.AUTH_SECRET) return env.AUTH_SECRET
  const file = path.join(path.dirname(env.DATABASE_FILE), 'auth-secret')
  if (existsSync(file)) return readFileSync(file, 'utf8')
  mkdirSync(path.dirname(file), { recursive: true })
  // Written whole under a name of its own, then linked: `link` fails when the file is there, so two processes starting
  // together agree on one secret and neither reads it half written.
  const draft = `${file}-${randomBytes(6).toString('hex')}`
  writeFileSync(draft, randomBytes(32).toString('hex'), { mode: 0o600 })
  try {
    linkSync(draft, file)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
  } finally {
    rmSync(draft)
  }
  return readFileSync(file, 'utf8')
}
