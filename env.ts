import { z } from 'zod'
import { env as loadEnv } from 'custom-env'

type AppStage = 'dev' | 'test' | 'production'

function resolveAppStage(): AppStage {
  const stage = process.env.APP_STAGE ?? process.env.NODE_ENV
  if (stage === 'production') return 'production'
  if (stage === 'test') return 'test'
  return 'dev'
}

const appStage = resolveAppStage()
process.env.APP_STAGE = appStage

if (appStage === 'dev') {
  loadEnv()
} else if (appStage === 'test') {
  loadEnv('test')
}

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),

  APP_STAGE: z.enum(['dev', 'test', 'production']),

  PORT: z.coerce.number().int().positive().max(65535).default(3000),

  CORS_ORIGINS: z.string().optional(),

  TRUST_PROXY: z.coerce.number().int().min(0).max(10).optional(),

  DATABASE_URL: z.string().startsWith('postgresql://'),

  JWT_SECRET: z.string().min(32, 'must be at least 32 chars long'),

  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+\s*(ms|s|m|h|d|w)$/, 'must be a duration like 7d, 12h, or 30m')
    .default('7d'),

  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(20).default(12),
})

export type Env = z.infer<typeof envSchema>

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
  console.error('Invalid environment variables:')
  for (const issue of parsedEnv.error.issues) {
    const path = issue.path.join('.')
    console.error(`${path}: ${issue.message}`)
  }
  throw new Error('Invalid environment variables')
}

const env = parsedEnv.data

export const isProd = () => env.APP_STAGE === 'production'
export const isDev = () => env.APP_STAGE === 'dev'
export const isTest = () => env.APP_STAGE === 'test'

export default env
