import db, { closeDb } from './connection.model.ts'
import { users, entries, habits, habitTags, tags } from './schema.ts'
import hashPassword from '../../utils/password.ts'
import { isProd } from '../../env.ts'
import { logError } from '../../utils/logError.ts'
import fs from 'node:fs'
import readline from 'node:readline/promises'

const demoUsers = JSON.parse(
  fs.readFileSync(import.meta.dirname + '/_data/users.json', 'utf8'),
)

const demoHabits = JSON.parse(
  fs.readFileSync(import.meta.dirname + '/_data/habits.json', 'utf8'),
)

const demoTags = JSON.parse(
  fs.readFileSync(import.meta.dirname + '/_data/tags.json', 'utf8'),
)

async function importData() {
  console.log('🌱 Starting database seed...')
  const hashedPassword = await hashPassword(demoUsers.password)

  await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ ...demoUsers, password: hashedPassword })
      .returning()

    if (!user) {
      throw new Error('Failed to insert demo user')
    }

    const [exerciseHabit] = await tx
      .insert(habits)
      .values({ ...demoHabits, userId: user.id })
      .returning()

    if (!exerciseHabit) {
      throw new Error('Failed to insert demo habit')
    }

    const [healthTag] = await tx.insert(tags).values(demoTags).returning()

    if (!healthTag) {
      throw new Error('Failed to insert demo tag')
    }

    await tx.insert(habitTags).values({
      habitId: exerciseHabit.id,
      tagId: healthTag.id,
    })

    const today = new Date()
    today.setHours(12, 0, 0, 0)

    for (let i = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      await tx.insert(entries).values({
        habitId: exerciseHabit.id,
        completionDate: date,
        note: 'Great work out',
      })
    }
  })
  console.log('successfully uploaded data.')
}

async function confirmDelete() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  const answer = await rl.question(
    'This will delete ALL data. Type "yes" to continue: ',
  )
  rl.close()
  return answer.trim().toLowerCase() === 'yes'
}

async function deleteData() {
  if (isProd()) {
    console.error('Refusing to delete data in production.')
    process.exitCode = 1
    return
  }

  if (!process.argv.includes('--force')) {
    if (!process.stdin.isTTY) {
      console.error(
        'Refusing to delete data without confirmation in a non-interactive terminal. Pass --force to skip confirmation.',
      )
      process.exitCode = 1
      return
    }
    if (!(await confirmDelete())) {
      console.log('Deletion cancelled.')
      return
    }
  }

  console.log('deleting data from db...')
  await db.transaction(async (tx) => {
    await tx.delete(entries)
    await tx.delete(habitTags)
    await tx.delete(habits)
    await tx.delete(tags)
    await tx.delete(users)
  })
  console.log('All data deleted.')
}

try {
  if (process.argv[2] === '-i') {
    await importData()
  } else if (process.argv[2] === '-d') {
    await deleteData()
  } else {
    console.log('Usage: node src/db/seed.ts [-i] [-d [--force]]')
  }
} catch (err) {
  logError('Seed failed', err)
  process.exitCode = 1
} finally {
  await closeDb()
}
