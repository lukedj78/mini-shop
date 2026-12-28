import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { beforeEach, expect, it, vi } from 'vitest'

// Outside Next this import only throws.
vi.mock('server-only', () => ({}))

let folder: string

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'mini-shop-secret-'))
  vi.stubEnv('DATABASE_FILE', path.join(folder, 'new', 'shop.db'))
  vi.resetModules()
})

it('makes one secret and gives it back every time, with nothing left over', async () => {
  const { authSecret } = await import('@/lib/auth/secret')
  const secret = authSecret()
  expect(secret).toMatch(/^[0-9a-f]{64}$/)
  expect(authSecret()).toBe(secret)
  expect(readdirSync(path.join(folder, 'new'))).toEqual(['auth-secret'])
})
