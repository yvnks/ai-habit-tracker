type ErrorWithCode = { code?: unknown }

/**
 * Log an error without dumping raw error objects, which can contain
 * sensitive query parameters (passwords, emails, IDs).
 */
export function logError(context: string, error: unknown) {
  if (error instanceof Error) {
    const code = (error as ErrorWithCode).code
    if (typeof code === 'string') {
      console.error(context, { name: error.name, code })
      return
    }
    console.error(context, { name: error.name, message: error.message })
    return
  }

  console.error(context, { type: typeof error })
}

export default logError
