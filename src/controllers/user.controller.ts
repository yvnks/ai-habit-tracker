import type { Response } from 'express'
import { eq } from 'drizzle-orm'
import db from '../db/connection.model.ts'
import { users } from '../db/schema.ts'
import type { AuthenticatedRequest } from '../middlewares/auth.middleware.ts'
import { logError } from '../../utils/logError.ts'

const publicUserFields = {
  id: users.id,
  email: users.email,
  username: users.username,
  firstName: users.firstName,
  lastName: users.lastName,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
}

export const getUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const targetId = req.params.id
    if (typeof targetId !== 'string') {
      return res.status(400).json({ error: 'Invalid user id' })
    }

    const [user] = await db
      .select(publicUserFields)
      .from(users)
      .where(eq(users.id, targetId))
      .limit(1)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.status(200).json({ user })
  } catch (err) {
    logError('Failed to fetch user', err)
    res.status(500).json({ error: 'Failed to fetch user' })
  }
}

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const targetId = req.params.id
    if (typeof targetId !== 'string') {
      return res.status(400).json({ error: 'Invalid user id' })
    }

    const { firstName, lastName } = req.body
    const updates: Partial<typeof users.$inferInsert> = {}
    if (firstName !== undefined) updates.firstName = firstName
    if (lastName !== undefined) updates.lastName = lastName

    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, targetId))
      .returning(publicUserFields)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user,
    })
  } catch (err) {
    logError('Failed to update user', err)
    res.status(500).json({ error: 'Failed to update user' })
  }
}

export const deleteUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const targetId = req.params.id
    if (typeof targetId !== 'string') {
      return res.status(400).json({ error: 'Invalid user id' })
    }

    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, targetId))
      .returning({ id: users.id })

    if (!deleted) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.status(204).send()
  } catch (err) {
    logError('Failed to delete user', err)
    res.status(500).json({ error: 'Failed to delete user' })
  }
}
