import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { env } from 'cloudflare:workers'
import * as schema from './schema.ts'

export function createDb() {
  const pool = new Pool({ connectionString: env.HYPERDRIVE.connectionString })
  const db = drizzle(pool, { schema })
  return { db, pool }
}
