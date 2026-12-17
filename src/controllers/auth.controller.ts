import type { Request, Response } from 'express'
import { db } from '../db/connection.model.ts'
import { users, type NewUser } from '../db/schema.ts'
import { generateToken } from '../../utils/jwt.ts'
import hashPassword, { comparePaswords } from '../../utils/password.ts'
import { eq } from 'drizzle-orm'
import { ZodError } from 'zod'

export const register = async (
  req: Request<any, any, NewUser>,
  res: Response,
) => {
  try {
    const hashedPassword = await hashPassword(req.body.password)

    const [user] = await db
      .insert(users)
      .values({
        ...req.body,
        password: hashedPassword,
      })
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName,
        createdAt: users.createdAt,
      })

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    })

    return res.status(201).json({
      message: 'User created',
      data: { user, token },
    })
  } catch (e) {
    console.error('Sign up failed', e)
    return res.status(500).json({ error: 'Failed to create user' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    if (!user) {
      return res.status(401).json({
        error: `No account found.`,
      })
    }

    const isvalidPassword = await comparePaswords(password, user.password)

    if (!isvalidPassword) {
      return res.status(401).json({
        error: 'invalid credentials',
      })
    }

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    })

    return res.status(201).json({
      message: 'Welcome back',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
      token,
    })
  } catch (err) {
    if (err instanceof ZodError) {
      console.log('Validation Error, try again!')
    }
    console.error('Log in failed.', err)
    res.status(500).json({
      error: 'Log in failed',
    })
  }
}
