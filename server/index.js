import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createApiRouter } from './api.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const root = path.resolve(__dirname, '..')
const isProd = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT || (isProd ? 3000 : 3001))

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use('/api', createApiRouter())

if (isProd) {
  const dist = path.join(root, 'dist')
  app.use(express.static(dist))
  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      res.status(404).json({ success: false, error: 'Not found' })
      return
    }
    res.sendFile(path.join(dist, 'index.html'))
  })
}

app.listen(port, () => {
  console.log(`InstaUpdate API on http://localhost:${port}`)
})
