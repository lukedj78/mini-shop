import { z } from 'zod'

const schema = z.object({
  /** The SQLite file. It is created and filled at the first request. */
  DATABASE_FILE: z.string().min(1).default('data/mini-shop.db'),
  /** Where the shop is opened. Passkeys are tied to this address. By default this machine, on the port in use. */
  APP_URL: z.url().optional(),
  PORT: z.coerce.number().int().default(3000),
  /** Signs the sessions. By default one is made and kept beside the database. */
  AUTH_SECRET: z.string().min(32).optional(),
})

// Everything has a default, so the shop starts with one command and no .env file.
export const env = schema.parse(process.env)

export const appUrl = env.APP_URL ?? `http://localhost:${env.PORT}`
