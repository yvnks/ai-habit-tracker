// run server without turning it on.
import request from 'supertest'
import app from '../src/server.ts'
import { cleanupDb, createTestUser } from './setup/dbHelpers.ts'
import { describe, afterEach, it, expect } from 'vitest'

describe('Authentication Endpoints', () => {
  afterEach(async () => {
    await cleanupDb()
  })

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user with valid data.', async () => {
      const userdata = {
        email: `test-${Date.now()}@gmail.com`,
        username: `testuser`,
        password: 'admin@123',
      }
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userdata)
        .expect(201)

      expect(response.body).toHaveProperty('message', 'User created')
      expect(response.body.data).toHaveProperty('user')
      expect(response.body.data).toHaveProperty('token')
      expect(response.body.data.user).not.toHaveProperty('password')
    })
  })

  describe('POST /api/v1/auth/login', () => {
    it('should log in with valid credentials', async () => {
      const testUsr = await createTestUser()

      const creds = {
        email: testUsr.user.email,
        password: testUsr.rawPassword,
      }

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(creds)
        .expect(200)

      expect(response.body).toHaveProperty('message')
      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('token')
      expect(response.body).not.toHaveProperty('password')
    })
  })
})
