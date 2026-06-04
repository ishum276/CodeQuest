import { create } from 'zustand'

const useStore = create((set, get) => ({
  // ── Loaded data ────────────────────────────────────────────────────────────
  mapData:    null,
  progress:   { xp: 0, defeated: {}, collectedInsights: {} },

  // ── UI ─────────────────────────────────────────────────────────────────────
  difficulty: 'beginner',
  view:       'galaxy',   // 'galaxy' | 'fight'

  // ── Active fight ────────────────────────────────────────────────────────────
  activeMonster: null,
  activeSin:     null,
  arc:           null,
  meta:          null,
  fightPhase:    'idle',  // 'idle'|'loading'|'act1'|'act2'|'act3'|'fight'|'loot'|'collected'

  // ── Actions ──────────────────────────────────────────────────────────────

  initGame: async () => {
    try {
      const [mapRes, progRes] = await Promise.all([fetch('/map'), fetch('/progress')])
      set({ mapData: await mapRes.json(), progress: await progRes.json() })
    } catch (e) {
      console.error('initGame failed', e)
    }
  },

  setDifficulty: (difficulty) => set({ difficulty }),

  startFight: async (monster) => {
    set({ view: 'fight', activeMonster: monster, fightPhase: 'loading' })
    try {
      const { difficulty, progress } = get()
      const metaRes = await fetch(`/content/${monster.key}`)
      const meta    = await metaRes.json()

      const collectedSins = progress.defeated?.[monster.key] ?? []
      const pool     = (meta.availableSins ?? []).filter(s => !collectedSins.includes(s))
      const sinPool  = pool.length > 0 ? pool : (meta.availableSins ?? [])
      const sin      = sinPool[Math.floor(Math.random() * sinPool.length)]

      const arcRes = await fetch(`/content/${monster.key}/story?sin=${sin}&difficulty=${difficulty}`)
      const arc    = await arcRes.json()

      set({ activeSin: sin, arc, meta, fightPhase: 'act1' })
    } catch (e) {
      console.error('startFight failed', e)
      set({ view: 'galaxy', fightPhase: 'idle' })
    }
  },

  nextPhase: () => {
    const seq = { act1: 'act2', act2: 'act3', act3: 'fight' }
    const next = seq[get().fightPhase]
    if (next) set({ fightPhase: next })
  },

  winFight: () => set({ fightPhase: 'loot' }),

  collectLoot: async () => {
    const { activeMonster, activeSin, progress, arc } = get()
    const key   = activeMonster.key
    const sins  = progress.defeated?.[key] ?? []

    // Idempotent: don't double-add
    const nextSins = sins.includes(activeSin) ? sins : [...sins, activeSin]
    const nextInsights = {
      ...(progress.collectedInsights ?? {}),
      [key]: [...((progress.collectedInsights?.[key]) ?? []), ...(sins.includes(activeSin) ? [] : [arc.insight])],
    }

    const next = {
      ...progress,
      xp:       (progress.xp ?? 0) + (sins.includes(activeSin) ? 0 : 100),
      defeated: { ...progress.defeated, [key]: nextSins },
      collectedInsights: nextInsights,
    }

    try {
      await fetch('/progress', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(next),
      })
    } catch (e) {
      console.error('save failed', e)
    }
    set({ progress: next, fightPhase: 'collected' })
  },

  returnToGalaxy: () => set({
    view: 'galaxy', activeMonster: null, activeSin: null,
    arc: null, meta: null, fightPhase: 'idle',
  }),
}))

export default useStore
