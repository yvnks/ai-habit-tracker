import app from './src/server.ts'

const PORT: number = 5001

app.listen(PORT, () => {
  console.log(`server is running on PORT: http://localhost:${PORT}`)
})
