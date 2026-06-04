import { useRef, useEffect } from 'react'
import useStore from '../store.js'

// ── Starfield canvas ─────────────────────────────────────────────────────────

function Stars() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    for (let i = 0; i < 280; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const r = Math.random() * 1.2 + 0.2
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.6 + 0.2).toFixed(2)})`
      ctx.fill()
    }

    // Faint nebula glow
    const gx = canvas.width * 0.25, gy = canvas.height * 0.35
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, 340)
    grad.addColorStop(0, 'rgba(99,102,241,0.07)')
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  return <canvas ref={ref} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />
}

// ── Monster node button ───────────────────────────────────────────────────────

function MonsterNode({ monster, progress, onFight }) {
  const sins     = progress.defeated?.[monster.key] ?? []
  const count    = sins.length
  const mastered = count >= 7
  const started  = count > 0 && !mastered
  const locked   = monster.locked

  let classes = 'transition-all duration-200 hover:scale-105 active:scale-95 '
  let style   = {}

  if (locked) {
    classes += 'border border-slate-700 text-slate-600 cursor-not-allowed bg-slate-900/60'
  } else if (mastered) {
    classes += 'border border-emerald-500/70 text-emerald-300 bg-slate-900/80 cursor-pointer'
    style    = { boxShadow: '0 0 14px rgba(52,211,153,0.25)' }
  } else if (started) {
    classes += 'border border-violet-500/70 text-violet-200 bg-slate-900/80 cursor-pointer'
    style    = { boxShadow: '0 0 14px rgba(139,92,246,0.3)' }
  } else {
    classes += 'border border-indigo-500/60 text-indigo-200 bg-slate-900/80 cursor-pointer animate-pulse-slow'
    style    = { boxShadow: '0 0 12px rgba(99,102,241,0.3)' }
  }

  return (
    <button
      onClick={() => !locked && onFight(monster)}
      disabled={locked}
      className={`px-5 py-2.5 rounded-xl text-sm font-medium ${classes}`}
      style={style}
    >
      {monster.label}
      {started  && <span className="ml-2 text-xs opacity-50 font-normal">{count}/7</span>}
      {mastered && <span className="ml-2 text-emerald-400">★</span>}
    </button>
  )
}

// ── Planet orb + monsters ─────────────────────────────────────────────────────

function Planet({ planet, progress, onFight }) {
  const { position, label, monsters, locked } = planet

  return (
    <div
      className="absolute flex flex-col items-center gap-5"
      style={{
        left:      `${position.x * 100}%`,
        top:       `${position.y * 100}%`,
        transform: 'translate(-50%, -50%)',
        zIndex:    1,
      }}
    >
      {/* Orb */}
      <div
        className="w-28 h-28 rounded-full flex items-center justify-center select-none"
        style={{
          background:  locked
            ? 'radial-gradient(circle at 35% 35%, #1e293b, #0f172a)'
            : 'radial-gradient(circle at 35% 35%, #4f46e5, #1e1b4b)',
          boxShadow: locked
            ? 'none'
            : '0 0 35px 6px rgba(99,102,241,0.25), 0 0 70px 12px rgba(99,102,241,0.1)',
        }}
      >
        <span className="text-white font-bold text-lg tracking-wide">{label}</span>
      </div>

      {/* Monster list */}
      <div className="flex flex-col items-center gap-3">
        {monsters.map(m => (
          <MonsterNode key={m.key} monster={m} progress={progress} onFight={onFight} />
        ))}
      </div>
    </div>
  )
}

// ── Galaxy map ────────────────────────────────────────────────────────────────

export default function GalaxyMap() {
  const mapData      = useStore(s => s.mapData)
  const progress     = useStore(s => s.progress)
  const difficulty   = useStore(s => s.difficulty)
  const setDifficulty = useStore(s => s.setDifficulty)
  const startFight   = useStore(s => s.startFight)

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#050a1a' }}>
      <Stars />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold tracking-widest"
          style={{ background: 'linear-gradient(90deg,#818cf8,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          GALAXY DSA
        </h1>

        <div className="flex items-center gap-5">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Mode</span>
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="bg-slate-800/80 text-violet-300 border border-violet-800/50 rounded-lg px-3 py-1 text-sm cursor-pointer outline-none"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="hard">Hard Mode</option>
            </select>
          </label>

          <div className="text-sm">
            <span className="text-slate-500">XP </span>
            <span className="text-yellow-400 font-bold">{progress.xp ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Planet nodes */}
      {mapData
        ? mapData.planets.map(p => (
            <Planet key={p.id} planet={p} progress={progress} onFight={startFight} />
          ))
        : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-violet-400 animate-pulse text-sm tracking-widest">
              LOADING GALAXY...
            </span>
          </div>
        )
      }

      {/* Lore tagline */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
        <p className="text-slate-600 text-xs tracking-widest">
          DISCOVER THE ALGORITHM · EARN THE LOOT CARD
        </p>
      </div>
    </div>
  )
}
