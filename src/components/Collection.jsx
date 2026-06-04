import { motion } from 'framer-motion'
import useStore from '../store.js'
import { Glyph } from '../lib/glyphs.jsx'

const SINS = ['pride', 'wrath', 'gluttony', 'greed', 'lust', 'sloth', 'envy']
const SIN_COLOR = {
  pride: '#a855f7', wrath: '#ef4444', gluttony: '#84cc16', greed: '#eab308',
  lust: '#ec4899', sloth: '#38bdf8', envy: '#22c55e',
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function Tablet({ sin, owned }) {
  const color = SIN_COLOR[sin]
  return (
    <motion.div
      whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      title={cap(sin)}
      className="relative rounded-md flex flex-col items-center justify-center"
      style={{
        aspectRatio: '3 / 4',
        background: owned
          ? `linear-gradient(180deg, ${color}26, rgba(10,8,6,0.9))`
          : 'linear-gradient(180deg, #15110c, #0b0907)',
        border: owned ? `1px solid ${color}` : '1px solid rgba(58,42,22,0.5)',
        boxShadow: owned ? `0 0 18px ${color}44, inset 0 0 20px ${color}18` : 'inset 0 0 16px rgba(0,0,0,0.6)',
      }}
    >
      <Glyph keyName={sin} size={34} color={owned ? color : '#4a3a2a'} opacity={owned ? 1 : 0.4} />
      <div className="ui-label text-[8px] mt-1.5" style={{ color: owned ? color : '#4a3a2a' }}>{cap(sin)}</div>
    </motion.div>
  )
}

function ConceptCase({ node, collected, delay }) {
  const have = new Set(collected)
  const mastered = have.size >= 7
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="rounded-xl p-5"
      style={{
        background: 'linear-gradient(160deg, rgba(20,15,10,0.9), rgba(10,8,6,0.95))',
        border: mastered ? '1px solid rgba(110,231,183,0.5)' : '1px solid rgba(58,42,22,0.5)',
        boxShadow: mastered ? '0 0 24px rgba(110,231,183,0.14)' : 'none',
      }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="concept-name text-base text-amber-50">{node.label}</div>
          <div className="ui-label text-[9px] text-amber-800/70">{node.tier} · {have.size}/7 forms</div>
        </div>
        {mastered && <span className="ui-label text-[10px] text-emerald-300">★ mastered</span>}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {SINS.map(sin => <Tablet key={sin} sin={sin} owned={have.has(sin)} />)}
      </div>
    </motion.div>
  )
}

export default function Collection() {
  const mapData  = useStore(s => s.mapData)
  const progress = useStore(s => s.progress)
  const close    = useStore(s => s.closeCollection)

  const total = Object.values(progress.defeated ?? {}).reduce((n, a) => n + a.length, 0)
  const planets = mapData?.planets ?? []

  return (
    <div className="min-h-screen p-8" style={{ background: 'radial-gradient(circle at 50% 0%, #1a120a, #070504 60%)', cursor: 'crosshair' }}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="concept-name text-2xl text-amber-100">The Reliquary</h1>
            <p className="ui-label text-[10px] text-amber-800/70 mt-1">{total} cards · {progress.xp ?? 0} XP</p>
          </div>
          <button onClick={close} className="ui-label text-[10px] px-5 py-2 rounded-xl text-amber-200/80 hover:text-amber-100 transition-colors"
            style={{ border: '1px solid rgba(139,94,60,0.45)' }}>← Back</button>
        </div>

        {planets.filter(p => (p.monsters ?? []).length).map(planet => (
          <div key={planet.id} className="mb-10">
            <div className="ui-label text-[10px] mb-4" style={{ color: planet.accent }}>{planet.label}</div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {planet.monsters.map((node, i) => (
                <ConceptCase key={node.key} node={node} collected={progress.defeated?.[node.key] ?? []} delay={i * 0.06} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
