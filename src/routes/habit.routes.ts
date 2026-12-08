import { Router } from 'express'

const router = Router()

router.get('/', (req, res) => {
  res.status(200).json({
    message: 'good habits!',
  })
})

router.get('/:id', (req, res) => {
  res.status(200).json({
    message: 'got one habit.',
  })
})

router.post('/', (req, res) => {
  res.json({ message: 'created habit' })
})

router.patch('/:id', (req, res) => {
  res.json({ message: 'updated habit' })
})

router.delete('/:id', (req, res) => {
  res.json({ message: 'deleted habit' })
})

router.post('/:id/complete', (req, res) => {
  res.json({ status: 'done habit' })
})

export default router
