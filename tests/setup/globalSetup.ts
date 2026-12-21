import { sql } from 'drizzle-orm'
import db, { closeDb } from '../../src/db/connection.model.ts'
import { users, habits, entries, tags, habitTags } from '../../src/db/schema.ts'
import { execSync } from 'node:child_process'

export default async function setup() {
  console.log('ℹ️: setting up the database')

  try {
    await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`)

    console.log('pushing schema using drizzle-kit')
    execSync(
      `npx drizzle-kit push --url="${process.env.DATABASE_URL}" --schema="./src/db/schema.ts" --dialect="postgresql"`,
      {
        stdio: 'inherit',
        cwd: process.cwd(),
      },
    )

    console.log('🎉Test DB created')
  } catch (err) {
    console.error('❌ failed to set up test db', err)
    throw err
  }

  return async () => {
    await closeDb()
  }
}
