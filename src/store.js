import { create } from 'zustand'
import { tierConfig } from './lib/progression.js'
import { processEvent } from './lib/attributeEngine.js'

const DEFAULT_SPAWN = { nx: 0.12, ny: 0.6 }

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Assign concepts to tomb positions at random — the player can't know what concept
// is behind a door until they enter. Reshuffles each time the planet is entered.
function makeTombLayout(planet) {
  const nodes = planet?.monsters ?? []
  const positions = nodes.map(n => n.position)
  return shuffle(nodes).map((node, i) => ({ node, pos: positions[i] ?? { x: 0.5, y: 0.5 } }))
}

async function saveProgress(progress) {
  try {
    await fetch('/progress', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(progress),
    })
  } catch (e) {
    console.error('save failed', e)
  }
}

const useStore = create((set, get) => ({
  // ── Loaded data ────────────────────────────────────────────────────────────
  mapData:    null,
  progress:   { xp: 0, defeated: {}, collectedInsights: {}, tier: null,
                attributes: {}, stats: {}, firedOnce: {}, diedConcepts: {},
                systemLog: [], title: null, sessions: 0 },
  soulCache:  {},

  // ── Pair'Veth system ───────────────────────────────────────────────────────
  notifications: [],     // active system notifications (HUD shows newest 2)
  statusOpen:   false,
  journeyOpen:  false,

  // ── Progression ──────────────────────────────────────────────────────────
  tier:       null,

  // ── Navigation ─────────────────────────────────────────────────────────────
  view:        'boot',   // boot|tier-select|galaxy|descent|planet|tomb|fight|collection
  prevView:    'galaxy',
  pendingPlanet: null,

  // ── Active planet / explore ──────────────────────────────────────────────
  activePlanet:  null,
  planetSoul:    null,
  tombLayout:    [],     // session-only: [{ node, pos }] — concept↔position shuffled
  narrationDone: false,
  checkpoint:    { ...DEFAULT_SPAWN },
  respawnTick:   0,      // bumps to force the explorer back to the checkpoint
  deaths:        0,

  // ── Active fight ────────────────────────────────────────────────────────────
  activeMonster: null,
  activeSin:     null,
  arc:           null,
  meta:          null,
  fightStatus:   'idle', // idle|loading|active|unwritten

  // ── Boot ───────────────────────────────────────────────────────────────────
  initGame: async () => {
    try {
      const [mapRes, progRes] = await Promise.all([fetch('/map'), fetch('/progress')])
      const mapData  = await mapRes.json()
      const progress = await progRes.json()
      // each load is a new "session" the system has watched
      progress.sessions = (progress.sessions ?? 0) + 1
      set({ mapData, progress, tier: progress.tier ?? null, view: progress.tier ? 'galaxy' : 'tier-select' })
      saveProgress(progress)
    } catch (e) {
      console.error('initGame failed', e)
      set({ view: 'tier-select' })
    }
  },

  chooseTier: async (tier) => {
    const next = { ...get().progress, tier }
    set({ tier, progress: next, view: 'galaxy' })
    await saveProgress(next)
  },

  // ── Galaxy → descent → planet ──────────────────────────────────────────────
  selectPlanet: (planet) => { if (!planet.locked) set({ pendingPlanet: planet }) },
  cancelPlanet: () => set({ pendingPlanet: null }),

  confirmDescent: async () => {
    const planet = get().pendingPlanet
    if (!planet) return
    set({ pendingPlanet: null, activePlanet: planet, view: 'descent', planetSoul: null,
          narrationDone: false, checkpoint: { ...DEFAULT_SPAWN },
          tombLayout: makeTombLayout(planet) })
    try {
      const cached = get().soulCache[planet.id]
      const soul = cached ?? await (await fetch(`/planet/${planet.id}`)).json()
      set({ planetSoul: soul, soulCache: { ...get().soulCache, [planet.id]: soul } })
    } catch (e) {
      console.error('planet soul load failed', e)
      set({ planetSoul: { soul: { narration: [] }, label: planet.label } })
    }
  },

  enterPlanet: () => set({ view: 'planet' }),
  completeNarration: () => set({ narrationDone: true }),
  leavePlanet: () => set({ view: 'galaxy', activePlanet: null, planetSoul: null, narrationDone: false }),

  // ── Explore → tomb → fight ─────────────────────────────────────────────────
  enterTomb: async (monster) => {
    const { tier, progress } = get()
    set({ view: 'tomb', activeMonster: monster, fightStatus: 'loading', arc: null, meta: null })
    try {
      const cfg = tierConfig(tier)
      const metaRes = await fetch(`/content/${monster.key}`)
      if (!metaRes.ok) { set({ fightStatus: 'unwritten' }); return }
      const meta = await metaRes.json()

      const collected = progress.defeated?.[monster.key] ?? []
      const pool = (meta.availableSins ?? []).filter(s => !collected.includes(s))
      const sinPool = pool.length ? pool : (meta.availableSins ?? [])
      const sin = sinPool[Math.floor(Math.random() * sinPool.length)]

      const arcRes = await fetch(`/content/${monster.key}/story?sin=${sin}&difficulty=${cfg.storyDifficulty}`)
      if (!arcRes.ok) { set({ fightStatus: 'unwritten' }); return }
      const arc = await arcRes.json()

      set({ activeSin: sin, arc, meta, fightStatus: 'active' })
    } catch (e) {
      console.error('enterTomb failed', e)
      set({ fightStatus: 'unwritten' })
    }
  },

  beginFight:    () => set({ view: 'fight' }),
  abandonFight:  () => set({ view: 'planet', activeMonster: null, arc: null, meta: null, fightStatus: 'idle' }),

  // Persist a win (idempotent per sin) and set the checkpoint at this tomb.
  recordWin: async () => {
    const { activeMonster, activeSin, progress, arc, tombLayout } = get()
    const key = activeMonster.key
    const sins = progress.defeated?.[key] ?? []
    const isNew = !sins.includes(activeSin)
    const slot = tombLayout.find(t => t.node.key === key)
    const pos = slot?.pos ?? activeMonster.position ?? { x: DEFAULT_SPAWN.nx, y: DEFAULT_SPAWN.ny }

    const next = {
      ...progress,
      xp: (progress.xp ?? 0) + (isNew ? 100 : 0),
      defeated: { ...progress.defeated, [key]: isNew ? [...sins, activeSin] : sins },
      collectedInsights: {
        ...(progress.collectedInsights ?? {}),
        [key]: [...((progress.collectedInsights?.[key]) ?? []), ...(isNew ? [arc.insight] : [])],
      },
    }
    set({ progress: next, checkpoint: { nx: pos.x ?? DEFAULT_SPAWN.nx, ny: pos.y ?? DEFAULT_SPAWN.ny } })
    await saveProgress(next)
  },

  // Return to explore after a win; the just-cleared door is now open.
  returnToExplore: () => set({
    view: 'planet', narrationDone: true,
    activeMonster: null, activeSin: null, arc: null, meta: null, fightStatus: 'idle',
    respawnTick: get().respawnTick + 1,
  }),

  // Hard fail → respawn at the last checkpoint.
  die: () => set({
    view: 'planet', narrationDone: true, deaths: get().deaths + 1,
    activeMonster: null, activeSin: null, arc: null, meta: null, fightStatus: 'idle',
    respawnTick: get().respawnTick + 1,
  }),

  // ── Collection overlay ─────────────────────────────────────────────────────
  openCollection:  () => set({ prevView: get().view, view: 'collection' }),
  closeCollection: () => set({ view: get().prevView ?? 'galaxy' }),

  // ── Pair'Veth system ───────────────────────────────────────────────────────
  // Run a game event through the attribute engine; persist; queue notifications.
  recordSystem: async (evt) => {
    const { progress, notifications } = processEvent(get().progress, evt)
    const fired = notifications ?? []
    set({ progress, notifications: [...get().notifications, ...fired] })
    await saveProgress(progress)
    return fired
  },
  dismissNotification: (id) => set({ notifications: get().notifications.filter(n => n.id !== id) }),

  openStatus:   () => set({ statusOpen: true }),
  closeStatus:  () => set({ statusOpen: false }),
  openJourney:  () => set({ journeyOpen: true }),
  closeJourney: () => set({ journeyOpen: false }),
}))

if (typeof window !== 'undefined') window.__galaxy = useStore

export default useStore
