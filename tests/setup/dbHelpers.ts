import db from '../../src/db/connection.model.ts'
import {
  users,
  habits,
  entries,
  type NewUser,
  type NewHabit,
  habitTags,
  tags,
} from '../../src/db/schema.ts'
import { generateToken } from '../../utils/jwt.ts'
import hashPassword from '../../utils/password.ts'

export const createTestUser = async (userData: Partial<NewUser> = {}) => {
  const defaultData = {
    email: `test-${Date.now()}@example.com`,
    username: `testuser${Date.now()}`,
    password: 'adminpassword',
    firstName: 'test',
    lastName: 'user',
    ...userData,
  }

  const hashedPassword = await hashPassword(defaultData.password)
  const [user] = await db
    .insert(users)
    .values({
      ...defaultData,
      password: hashedPassword,
    })
    .returning()

  if (!user) {
    throw new Error('Failed to create user.')
  }

  const token = await generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
  })

  return { token, user, rawPassword: defaultData.password }
}

export const createTestHabit = async (
  userId: string,
  habitData: Partial<NewHabit> = {},
) => {
  const defaultData = {
    name: `Test habit ${Date.now()}`,
    description: `A test habit`,
    frequency: 'daily',
    targetCount: 1,
    ...habitData,
  }

  const [habit] = await db
    .insert(habits)
    .values({
      ...defaultData,
      userId,
    })
    .returning()

  return habit
}

export const cleanupDb = async () => {
  await db.delete(entries)
  await db.delete(habitTags)
  await db.delete(tags)
  await db.delete(habits)
  await db.delete(users)
  
}
