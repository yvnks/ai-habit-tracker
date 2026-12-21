import type { Request, Response, NextFunction } from 'express'
import env from '../../env.ts'

export class ApiError extends Error {
  message: string
  status: number
  name: string

  constructor(message: string, name: string, status: number) {
    super()
    this.message = message
    this.status = status
    this.name = name
  }
}

export const errorHandler = (
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let status = err.status || 500
  let message = err.message || 'internal server error'

  if (err.name === 'ValidationError') {
    status = 400
    message = 'Validation error.'
  }

  if (err.name === 'UnauthorizedError') {
    status = 401
    message = 'Unauthorized.'
  }

  return res.status(status).json({
    error: message,
    ...(env.APP_STAGE === 'dev' && {
      stack: err.stack,
      details: err.message,
    }),
  })
}
