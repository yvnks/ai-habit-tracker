import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema.ts'
import env, { isProd, isTest } from '../../env.ts'
import { logError } from '../../utils/logError.ts'
import { remember } from '@epic-web/remember'

function createPool() {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 10_000,
    query_timeout: 15_000,
  })

  pool.on('error', (err) => {
    logError('Idle database pool client error', err)
  })

  return pool
}

const pool: Pool =
  isProd() || isTest() ? createPool() : remember('dbPool', () => createPool()) // creates a dev singleton.

export const db = drizzle({ client: pool, schema })

let isClosed = false

export const closeDb = async () => {
  if (isClosed) {
    return
  }
  isClosed = true
  await pool.end()
}

export default db
