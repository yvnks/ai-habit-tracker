import { Router } from 'express'

const router = Router()

router.post('/register', (req, res) => {
  res.status(201).json({
    message: 'Successfully created.',
  })
})

router.post('/login', (req, res) => {
  res.status(201).json({
    message: 'Log in success',
  })
})

export default router
