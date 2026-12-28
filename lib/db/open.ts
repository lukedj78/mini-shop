import { mkdirSync } from 'node:fs'
import path from 'node:path'
import SQLite from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as authSchema from './auth-schema'
import * as shopSchema from './schema'
import { seed } from './seed'

const connect = (file: string) => {
  const client = new SQLite(file)
  // Readers don't wait for a writer, and two writers wait for each other instead of failing.
  client.pragma('journal_mode = WAL')
  client.pragma('busy_timeout = 5000')
  client.pragma('foreign_keys = ON')
  return drizzle(client, { schema: { ...shopSchema, ...authSchema }, casing: 'snake_case' })
}

export type Database = ReturnType<typeof connect>

/** Opens the file, brings its tables up to date and fills them the first time. `:memory:` works too, for the tests. */
export function openDatabase(file: string): Database {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true })
  const db = connect(file)
  migrate(db, { migrationsFolder: path.join(process.cwd(), 'lib/db/migrations') })
  seed(db)
  return db
}
