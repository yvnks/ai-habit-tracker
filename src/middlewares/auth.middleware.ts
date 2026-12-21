import type { Request, Response, NextFunction } from 'express'
import { verifyToken, type JwtPayload } from '../../utils/jwt.ts'

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    res.setHeader('WWW-Authenticate', 'Bearer')
    return res.status(401).json({
      error: 'Authentication required',
    })
  }

  const token = authHeader.slice('Bearer '.length).trim()

  if (!token) {
    res.setHeader('WWW-Authenticate', 'Bearer')
    return res.status(401).json({
      error: 'Authentication required',
    })
  }

  try {
    req.user = await verifyToken(token)
  } catch {
    res.setHeader('WWW-Authenticate', 'Bearer')
    return res.status(401).json({
      error: 'Invalid or expired token',
    })
  }

  next()
}
