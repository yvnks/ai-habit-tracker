import { jwtVerify, SignJWT } from 'jose'
import { createSecretKey } from 'node:crypto'
import { z } from 'zod'
import env from '../env.ts'

const JWT_ALGORITHM = 'HS256'
const JWT_ISSUER = 'habit-tracker-api'
const JWT_AUDIENCE = 'habit-tracker-api'

const jwtPayloadSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  username: z.string().min(1),
})

export type JwtPayload = z.infer<typeof jwtPayloadSchema>

export async function generateToken(payload: JwtPayload) {
  const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')

  return new SignJWT(payload)
    .setProtectedHeader({ alg: JWT_ALGORITHM })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN || '7d')
    .sign(secretKey)
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')

  const { payload } = await jwtVerify(token, secretKey, {
    algorithms: [JWT_ALGORITHM],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })

  return jwtPayloadSchema.parse(payload)
}
