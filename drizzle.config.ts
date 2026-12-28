import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: ['./lib/db/schema.ts', './lib/db/auth-schema.ts'],
  casing: 'snake_case',
  out: './lib/db/migrations',
})
