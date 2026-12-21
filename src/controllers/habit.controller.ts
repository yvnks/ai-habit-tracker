import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middlewares/auth.middleware.ts'
import db from '../db/connection.model.ts'
import { entries, habits, habitTags } from '../db/schema.ts'
import { logError } from '../../utils/logError.ts'
import { and, desc, eq } from 'drizzle-orm'

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { code?: unknown }).code === '23505'

export const createHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const { name, description, frequency, targetCount, tagIds } = req.body

    const result = await db.transaction(async (tx) => {
      const [newHabit] = await tx
        .insert(habits)
        .values({
          userId,
          name,
          description,
          frequency,
          targetCount,
        })
        .returning()

      if (!newHabit) {
        throw new Error('Failed to create habit')
      }

      if (tagIds && tagIds.length > 0) {
        const habitTagValues = tagIds.map((tagId: string) => ({
          habitId: newHabit.id,
          tagId,
        }))

        await tx.insert(habitTags).values(habitTagValues)
      }
      return newHabit
    })
    res.status(201).json({
      message: 'Habit created',
      habit: result,
    })
  } catch (error) {
    logError('Failed to create habit', error)
    res.status(500).json({
      error: 'Encountered error whiles creating a new habit.',
    })
  }
}

export const getUserHabits = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const userHabitWithTags = await db.query.habits.findMany({
      where: eq(habits.userId, userId),
      with: {
        habitTags: {
          with: {
            tag: true,
          },
        },
      },
      orderBy: [desc(habits.createdAt)],
    })

    const habitsWithTags = userHabitWithTags.map((habit) => ({
      ...habit,
      tags: habit.habitTags.map((ht) => ht.tag),
      habitTags: undefined,
    }))

    res.status(200).json({
      habits: habitsWithTags,
    })
  } catch (err) {
    logError('Fetch failed', err)
    res.status(500).json({
      error: 'Failed to fetch habits.',
    })
  }
}

export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const id = req.params.id
    if (typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid habit id' })
    }
    const { name, description, frequency, targetCount, tagIds } = req.body

    const updates: Partial<typeof habits.$inferInsert> = {}
    if (name !== undefined) updates.name = name
    if (description !== undefined) updates.description = description
    if (frequency !== undefined) updates.frequency = frequency
    if (targetCount !== undefined) updates.targetCount = targetCount

    const result = await db.transaction(async (tx) => {
      const [updatedHabit] = await tx
        .update(habits)
        .set({
          ...updates,
        })
        .where(and(eq(habits.id, id), eq(habits.userId, userId)))
        .returning()

      if (!updatedHabit) {
        return null
      }

      if (tagIds !== undefined) {
        await tx.delete(habitTags).where(eq(habitTags.habitId, id))

        if (tagIds.length > 0) {
          const habitTagValues = tagIds.map((tagId: string) => ({
            habitId: id,
            tagId,
          }))

          await tx.insert(habitTags).values(habitTagValues)
        }
      }

      return updatedHabit
    })

    if (!result) {
      return res.status(404).json({
        error: 'Habit not found',
      })
    }

    res.json({
      message: 'Updated successfully.',
      habit: result,
    })
  } catch (err) {
    logError('Failed to update habit.', err)
    res.status(500).json({
      error: 'Failed to update habit.',
    })
  }
}

export const deleteHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const id = req.params.id
    if (typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid habit id' })
    }

    const [deleted] = await db
      .delete(habits)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .returning({ id: habits.id })

    if (!deleted) {
      return res.status(404).json({ error: 'Habit not found' })
    }

    res.status(204).send()
  } catch (err) {
    logError('Failed to delete habit', err)
    res.status(500).json({ error: 'Failed to delete habit' })
  }
}

export const completeHabit = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const id = req.params.id
    if (typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid habit id' })
    }

    const habit = await db.query.habits.findFirst({
      where: and(eq(habits.id, id), eq(habits.userId, userId)),
      columns: { id: true },
    })

    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' })
    }

    const [entry] = await db
      .insert(entries)
      .values({
        habitId: habit.id,
        completionDate: new Date(),
      })
      .returning()

    res.status(201).json({
      message: 'Habit completed successfully',
      entry,
    })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return res.status(409).json({
        error: 'Habit already completed today',
      })
    }
    logError('Failed to complete habit', err)
    res.status(500).json({ error: 'Failed to complete habit' })
  }
}
