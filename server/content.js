import { readFile, readdir } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import matter from 'gray-matter'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT_DIR = join(ROOT, 'content')
const MAP_PATH = join(ROOT, 'map.json')

// 'dsa.two-sum' → content/dsa/two-sum/
function keyToDir(key) {
  return join(CONTENT_DIR, ...key.split('.'))
}

export async function loadMap() {
  return JSON.parse(await readFile(MAP_PATH, 'utf-8'))
}

export async function loadMeta(key) {
  return JSON.parse(await readFile(join(keyToDir(key), 'meta.json'), 'utf-8'))
}

// content/<planetId>/planet.json — the planet "soul" + keyed asset references
export async function loadPlanet(planetId) {
  return JSON.parse(await readFile(join(CONTENT_DIR, planetId, 'planet.json'), 'utf-8'))
}

export async function listSins(key) {
  const files = await readdir(keyToDir(key))
  return files.filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))
}

const SECTION_PATTERNS = [
  { key: 'act1',            re: /^## ACT 1/m },
  { key: 'act2',            re: /^## ACT 2/m },
  { key: 'act3',            re: /^## ACT 3/m },
  { key: 'lootCard',        re: /^## LOOT CARD/m },
  { key: 'codeTranslation', re: /^## CODE TRANSLATION/m },
]

function parseSections(content) {
  const hits = []
  for (const s of SECTION_PATTERNS) {
    const m = s.re.exec(content)
    if (m) hits.push({ key: s.key, start: m.index, bodyStart: content.indexOf('\n', m.index) + 1 })
  }
  hits.sort((a, b) => a.start - b.start)

  const result = {}
  for (let i = 0; i < hits.length; i++) {
    const end = i + 1 < hits.length ? hits[i + 1].start : content.length
    result[hits[i].key] = content.slice(hits[i].bodyStart, end).trim()
  }
  return result
}

const DIFFICULTY_LEVEL = { beginner: 1, intermediate: 2, advanced: 3, hard: 4 }

export async function loadStory(key, sin, difficulty = 'beginner') {
  const raw = await readFile(join(keyToDir(key), `${sin}.md`), 'utf-8')
  const { data: frontmatter, content } = matter(raw)

  const meta = await loadMeta(key)
  const level = DIFFICULTY_LEVEL[difficulty] ?? 1
  const insight = meta.insightLadder.find(i => i.level === level) ?? meta.insightLadder[0]

  return {
    key,
    sin,
    difficulty,
    frontmatter,
    sections: parseSections(content),
    insight,
  }
}
