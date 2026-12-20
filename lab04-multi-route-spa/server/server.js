import crypto from 'node:crypto'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'

dotenv.config({ path: '../.env' })

const app = express()
const PORT = process.env.PORT || 5000
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_ORIGIN }))
app.use(express.json())

const messagesByForum = {
  nasa: [
    {
      id: crypto.randomUUID(),
      author: 'Nguyen Ha Linh (24520963)',
      text: 'Artemis telemetry stream verified at 100% nominal.',
      timestamp: new Date('2026-12-21T02:00:00.000Z'),
    },
    {
      id: crypto.randomUUID(),
      author: 'Mission Control',
      text: 'AbortController cleanup prevents stale channel updates.',
      timestamp: new Date('2026-12-21T02:05:00.000Z'),
    },
  ],
  'esports-tribunal': [
    {
      id: crypto.randomUUID(),
      author: 'Nguyen Ha Linh (24520963)',
      text: 'Fair-Play docket #24520963 opened for evidence submission.',
      timestamp: new Date('2026-12-21T02:10:00.000Z'),
    },
  ],
  notNasa: [
    {
      id: crypto.randomUUID(),
      author: 'Nguyen Ha Linh (24520963)',
      text: 'Off-topic engineering lounge — Express 4 + Mongoose 8 ready.',
      timestamp: new Date('2026-12-21T02:15:00.000Z'),
    },
  ],
}

app.get('/api/messages/:forum', (req, res) => {
  const { forum } = req.params
  const list = messagesByForum[forum]
  if (!list) {
    return res.status(404).json({ error: `Unknown forum channel: ${forum}` })
  }
  return res.json({ forum, messages: list })
})

app.post('/api/messages/:forum', (req, res) => {
  const { forum } = req.params
  const list = messagesByForum[forum]
  if (!list) {
    return res.status(404).json({ error: `Unknown forum channel: ${forum}` })
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
  const author =
    typeof req.body?.author === 'string' ? req.body.author.trim() : ''

  if (!text || !author) {
    return res
      .status(400)
      .json({ error: 'Both author and text are required.' })
  }

  const created = {
    id: crypto.randomUUID(),
    author,
    text,
    timestamp: new Date(),
  }
  list.push(created)
  return res.status(201).json(created)
})

export default app

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Lab 4 Express server listening on http://localhost:${PORT}`)
  })
}
