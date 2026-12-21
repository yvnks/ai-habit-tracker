import { rateLimit, ipKeyGenerator } from 'express-rate-limit'
import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from './auth.middleware.ts'

const rateLimitExceeded = (_req: Request, res: Response) => {
  res.status(429).json({
    error: 'Too many requests, please try again later.',
  })
}

export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitExceeded,
})

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const user = (req as AuthenticatedRequest).user
    if (user) {
      return `user:${user.id}`
    }
    return ipKeyGenerator(req.ip ?? '')
  },
  handler: rateLimitExceeded,
})
