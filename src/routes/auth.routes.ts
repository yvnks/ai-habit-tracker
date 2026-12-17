import { Router } from 'express'
import { register, login } from '../controllers/auth.controller.ts'
import { validateBody } from '../middlewares/validation.middleware.ts'
import { insertUserSchema } from '../db/schema.ts'
import { z } from 'zod'

const router = Router()

const LoginSchema = z.object({
  email: z.email().refine((email) => email.endsWith('.com')),
  password: z.string().min(8, 'Password must be at lease 8 characters long.'),
})

router.post('/register', validateBody(insertUserSchema), register)

router.post('/login', validateBody(LoginSchema), login)

export default router
