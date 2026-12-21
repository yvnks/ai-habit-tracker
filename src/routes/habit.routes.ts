import { Router } from 'express'
import { z } from 'zod'
import {
  validateBody,
  validateParam,
} from '../middlewares/validation.middleware.ts'
import { authenticateToken } from '../middlewares/auth.middleware.ts'
import { apiRateLimiter } from '../middlewares/rateLimit.middleware.ts'
import {
  completeHabit,
  createHabit,
  deleteHabit,
  getUserHabits,
  updateHabit,
} from '../controllers/habit.controller.ts'
import { habitFrequencies } from '../db/schema.ts'

export const createHabitSchema = z.object({
  name: z.string(),
  description: z.string(),
  frequency: z.enum(habitFrequencies),
  targetCount: z.number().int().positive(),
  tagIds: z.array(z.string()).optional(),
})

export const updateHabitSchema = createHabitSchema.partial()

const habitIdSchema = z.object({
  id: z.uuid(),
})

const router = Router()

router.use(authenticateToken)
router.use(apiRateLimiter)

router.get('/', getUserHabits)

router.post('/', validateBody(createHabitSchema), createHabit)

router.patch(
  '/:id',
  validateParam(habitIdSchema),
  validateBody(updateHabitSchema),
  updateHabit,
)

router.delete('/:id', validateParam(habitIdSchema), deleteHabit)

router.post('/:id/complete', validateParam(habitIdSchema), completeHabit)

export default router
