import type { Request, Response, NextFunction } from 'express'
import { type ZodSchema, ZodError } from 'zod'

function validationErrorResponse(error: ZodError) {
  return {
    error: 'Validation failed',
    details: error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    })),
  }
}

// Validate a body. A function that return a func
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body)
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json(validationErrorResponse(error))
      }
      next(error)
    }
  }
}

export function validateParam(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params) as Request['params']
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json(validationErrorResponse(error))
      }
      next(error)
    }
  }
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedQuery = schema.parse(req.query)
      // Express 5 defines req.query as a getter on the prototype, so assign
      // an own property to shadow it with the parsed value.
      Object.defineProperty(req, 'query', {
        value: validatedQuery,
        writable: true,
        configurable: true,
        enumerable: true,
      })
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json(validationErrorResponse(error))
      }
      next(error)
    }
  }
}
