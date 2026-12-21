import { Router } from 'express'
import { register, login } from '../controllers/auth.controller.ts'
import { validateBody } from '../middlewares/validation.middleware.ts'
import { z } from 'zod'
import { authRateLimiter } from '../middlewares/rateLimit.middleware.ts'

const router = Router()

router.use(authRateLimiter)

const emailSchema = z
  .email()
  .max(255)
  .transform((email) => email.toLowerCase())

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72,
    'Password must be at most 72 bytes long.',
  )

export const registerSchema = z.object({
  email: emailSchema,
  username: z.string().min(1).max(25),
  password: passwordSchema,
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
})

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

router.post('/register', validateBody(registerSchema), register)

router.post('/login', validateBody(loginSchema), login)

export default router
