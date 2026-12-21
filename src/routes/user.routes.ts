import { Router } from 'express'
import type { NextFunction, Response } from 'express'
import { z } from 'zod'
import {
  authenticateToken,
  type AuthenticatedRequest,
} from '../middlewares/auth.middleware.ts'
import { apiRateLimiter } from '../middlewares/rateLimit.middleware.ts'
import {
  validateBody,
  validateParam,
} from '../middlewares/validation.middleware.ts'
import {
  deleteUser,
  getUser,
  updateUser,
} from '../controllers/user.controller.ts'

const userIdSchema = z.object({
  id: z.uuid(),
})

export const updateUserSchema = z
  .object({
    firstName: z.string().trim().min(1).max(50).optional(),
    lastName: z.string().trim().min(1).max(50).optional(),
  })
  .refine(
    (data) => data.firstName !== undefined || data.lastName !== undefined,
    { message: 'At least one field is required' },
  )

const requireSelf = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  if (req.params.id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  next()
}

const router = Router()

router.use(authenticateToken)
router.use(apiRateLimiter)

router.get('/:id', validateParam(userIdSchema), requireSelf, getUser)

router.patch(
  '/:id',
  validateParam(userIdSchema),
  requireSelf,
  validateBody(updateUserSchema),
  updateUser,
)

router.delete('/:id', validateParam(userIdSchema), requireSelf, deleteUser)

export default router
