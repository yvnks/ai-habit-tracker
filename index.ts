import app from './src/server.ts'
import env from './env.ts'

app.listen(env.PORT, () => {
  console.log(`server is running on PORT: http://localhost:${env.PORT}`)
})
