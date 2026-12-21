import type { Request, Response } from 'express'
import { db } from '../db/connection.model.ts'
import { users } from '../db/schema.ts'
import { generateToken } from '../../utils/jwt.ts'
import hashPassword, { comparePaswords } from '../../utils/password.ts'
import { logError } from '../../utils/logError.ts'
import { eq } from 'drizzle-orm'

type RegisterBody = {
  email: string
  username: string
  password: string
  firstName?: string
  lastName?: string
}

// A valid bcrypt hash used to equalize timing when an email is not found.
const DUMMY_PASSWORD_HASH =
  '$2b$12$dtYlwwcw4m7Dfw82EcQIkez3A0JeJp22kHQrYU/Qa3WzBo8ffIeAC'

export const register = async (
  req: Request<any, any, RegisterBody>,
  res: Response,
) => {
  try {
    const { email, username, password, firstName, lastName } = req.body
    const hashedPassword = await hashPassword(password)

    const [user] = await db
      .insert(users)
      .values({
        email,
        username,
        password: hashedPassword,
        ...(firstName !== undefined ? { firstName } : {}),
        ...(lastName !== undefined ? { lastName } : {}),
      })
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName,
        createdAt: users.createdAt,
      })

    if (!user) {
      throw new Error('Failed to create user')
    }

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
    logError('Sign up failed', e)
    return res.status(500).json({ error: 'Failed to create user' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    const isValidPassword = await comparePaswords(
      password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    )

    if (!user || !isValidPassword) {
      return res.status(401).json({
        error: 'Invalid email or password',
      })
    }

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    })

    return res.status(200).json({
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
    logError('Log in failed.', err)
    res.status(500).json({
      error: 'Log in failed',
    })
  }
}
