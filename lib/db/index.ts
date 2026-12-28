import 'server-only'
import { env } from '@/lib/env'
import { openDatabase, type Database } from './open'

export type { Database }

// `next dev` reloads modules on every change; the connection stays.
const store = globalThis as typeof globalThis & { shopDatabase?: Database }

/** Opened at the first use, never on import: `next build` loads every route and must not create a database. */
export const getDb = () => (store.shopDatabase ??= openDatabase(env.DATABASE_FILE))
