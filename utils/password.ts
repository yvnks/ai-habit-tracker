import bcrypt from 'bcrypt'
import env from '../env.ts'

export default async function hashPassword(password: string) {
  return bcrypt.hash(password, env.BCRYPT_ROUNDS)
}

export const comparePaswords = async (
  password: string,
  hashedPasword: string,
) => {
  return bcrypt.compare(password, hashedPasword)
}
