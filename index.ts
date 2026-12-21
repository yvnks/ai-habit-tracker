import app from './src/server.ts'
import env from './env.ts'
import { closeDb } from './src/db/connection.model.ts'
import { logError } from './utils/logError.ts'

const server = app.listen(env.PORT, () => {
  console.log(`server is running on PORT: http://localhost:${env.PORT}`)
})

server.on('error', (err) => {
  logError('HTTP server error', err)
  process.exit(1)
})

let shuttingDown = false

function shutdown(signal: string) {
  if (shuttingDown) {
    return
  }
  shuttingDown = true
  console.log(`${signal} received, shutting down gracefully...`)

  const forceExit = setTimeout(() => {
    console.error('Forced shutdown after timeout.')
    process.exit(1)
  }, 10_000)
  forceExit.unref()

  server.close(async (err) => {
    clearTimeout(forceExit)

    if (err) {
      logError('Error closing HTTP server', err)
      process.exitCode = 1
    }

    try {
      await closeDb()
    } catch (closeErr) {
      logError('Error closing database pool', closeErr)
      process.exitCode = 1
    }

    process.exit()
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('unhandledRejection', (reason) => {
  logError('Unhandled promise rejection', reason)
  shutdown('unhandledRejection')
})

process.on('uncaughtException', (err) => {
  logError('Uncaught exception', err)
  shutdown('uncaughtException')
})
