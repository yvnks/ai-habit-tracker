import db from './connection.model.ts'
import { users, entries, habits, habitTags, tags } from './schema.ts'
import fs from 'node:fs'

const demoUsers = JSON.parse(
  `${fs.readFileSync(import.meta.dirname + '/_data/users.json')}`,
)

const demoHabits = JSON.parse(
  `${fs.readFileSync(import.meta.dirname + '/_data/habits.json')}`,
)

const demoTags = JSON.parse(
  `${fs.readFileSync(import.meta.dirname + '/_data/tags.json')}`,
)

async function importData() {
  console.log('🌱Starting database seed...')
  try {
    const [user] = await db.insert(users).values(demoUsers).returning()
    const [exerciseHabit] = await db
      .insert(habits)
      .values({ ...demoHabits, userId: user?.id })
      .returning()
    const [healthTag] = await db.insert(tags).values(demoTags).returning()
    await db.insert(habitTags).values({
      habitId: exerciseHabit!.id,
      tagId: healthTag!.id,
    })

    const today = new Date()
    today.setHours(12, 0, 0, 0)

    for (let i: number = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      await db.insert(entries).values({
        habitId: exerciseHabit!.id,
        completionDate: date,
        note: 'Great work out',
      })
    }
    console.log('successfully uploaded data.')
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

async function deleteData() {
  console.log('deleting data from db...')
  try {
    await db.delete(entries)
    await db.delete(habitTags)
    await db.delete(habits)
    await db.delete(tags)
    await db.delete(users)
  } catch (err) {
    console.error('Failed to delete data:', err)
    process.exit(1)
  }
}

if (process.argv[2] === '-i') {
  await importData()
} else if (process.argv[2] === '-d') {
  await deleteData()
}
