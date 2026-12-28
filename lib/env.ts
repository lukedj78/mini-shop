import { z } from 'zod'

const schema = z.object({
  /** The SQLite file. It is created and filled at the first request. */
  DATABASE_FILE: z.string().min(1).default('data/mini-shop.db'),
})

// Everything has a default, so the shop starts with one command and no .env file.
export const env = schema.parse(process.env)
