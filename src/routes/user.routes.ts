import { Router } from 'express'

const router = Router({ mergeParams: true })

router.get('/', (req, res) => {
  res.status(200).json({
    message: 'all users',
  })
})

router.get('/:id', (req, res) => {
  res.status(200).json({
    message: 'user 1',
  })
})

router.post('/', (req, res) => {
  res.json({ message: 'created user' })
})

router.patch('/:id', (req, res) => {
  res.json({ message: 'updated user' })
})

router.delete('/:id', (req, res) => {
  res.json({ message: 'user deleted' })
})

export default router
