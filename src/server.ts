import express from 'express'
import authRoutes from './routes/auth.routes.ts'
import userRoutes from './routes/user.routes.ts'
import habitRoutes from './routes/habit.routes.ts'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { isTest } from '../env.ts'


const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev', {
  skip: () => isTest()
}))

// mount middlewares.
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/habits', habitRoutes)

export default app
