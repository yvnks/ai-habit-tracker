import express from 'express'

export const app = express()

app.get('/api', (req, res) => {
  res.json({
    msg: '<button>hello, world!</button>',
  })
})

export default app
