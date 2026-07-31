// import { drizzle } from 'drizzle-orm/node-postgres'
import { drizzle } from 'drizzle-orm/neon-http'

import * as schema from './schema.ts'
import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)
// export const db = drizzle(process.env.DATABASE_URL!, { schema })
export const db = drizzle(sql, { schema })
