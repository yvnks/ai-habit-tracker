import express from 'express'
import type { Request, Response } from 'express'
import authRoutes from './routes/auth.routes.ts'
import userRoutes from './routes/user.routes.ts'
import habitRoutes from './routes/habit.routes.ts'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { isTest } from '../env.ts'
import { errorHandler } from './middlewares/errorHandler.middleware.ts'

export const app = express()
app.use(helmet())
app.use(cors())
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true }))
app.use(
  morgan('dev', {
    skip: () => isTest(),
  }),
)

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' })
})

// mount middlewares.
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/habits', habitRoutes)

app.use(errorHandler)

export default app
