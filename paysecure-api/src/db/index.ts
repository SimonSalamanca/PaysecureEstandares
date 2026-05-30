import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema'

const { Pool } = pg

let db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getDb() {
  if (!db) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL ?? (() => { throw new Error('DATABASE_URL environment variable is required') })(),
    })
    db = drizzle(pool, { schema })
  }
  return db
}

export function setDb(mockDb: ReturnType<typeof drizzle<typeof schema>>) {
  db = mockDb
}

export function resetDb() {
  db = null
}
