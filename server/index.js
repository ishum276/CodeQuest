import express from 'express'
import cors from 'cors'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { readFile, writeFile } from 'fs/promises'
import { loadMap, loadMeta, loadStory, listSins, loadPlanet } from './content.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT      = join(__dirname, '..')
const DIST      = join(ROOT, 'dist')
const PORT      = process.env.PORT ?? 3000
const SAVE_PATH = process.env.SAVE_PATH ?? join(ROOT, 'progress.json')

const app = express()
app.use(cors())
app.use(express.json())

// ── API ──────────────────────────────────────────────────────────────────────

app.get('/map', async (_req, res) => {
  try {
    res.json(await loadMap())
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// GET /planet/dsa — the planet soul (aesthetic, narration, keyed assets)
app.get('/planet/:planetId', async (req, res) => {
  try {
    res.json(await loadPlanet(req.params.planetId))
  } catch (e) {
    res.status(404).json({ error: e.message })
  }
})

// GET /content/dsa.two-sum
app.get('/content/:key', async (req, res) => {
  try {
    const [meta, sins] = await Promise.all([
      loadMeta(req.params.key),
      listSins(req.params.key),
    ])
    res.json({ ...meta, availableSins: sins })
  } catch (e) {
    res.status(404).json({ error: e.message })
  }
})

// GET /content/dsa.two-sum/story?sin=pride&difficulty=beginner
app.get('/content/:key/story', async (req, res) => {
  const { sin, difficulty = 'beginner' } = req.query
  if (!sin) return res.status(400).json({ error: '?sin= required' })
  try {
    res.json(await loadStory(req.params.key, sin, difficulty))
  } catch (e) {
    res.status(404).json({ error: e.message })
  }
})

app.get('/progress', async (_req, res) => {
  try {
    res.json(JSON.parse(await readFile(SAVE_PATH, 'utf-8')))
  } catch {
    res.json({ xp: 0, defeated: {}, collectedInsights: {} })
  }
})

app.post('/progress', async (req, res) => {
  try {
    await writeFile(SAVE_PATH, JSON.stringify(req.body, null, 2))
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ── Static (production build) ────────────────────────────────────────────────

app.use(express.static(DIST))
app.get('*', (_req, res) => res.sendFile(join(DIST, 'index.html')))

// ── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n  Galaxy DSA server → http://localhost:${PORT}\n`)
})

export default app
