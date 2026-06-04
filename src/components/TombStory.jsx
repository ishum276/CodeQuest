import { motion } from 'framer-motion'
import useStore from '../store.js'
import ChamberBackground from './atmosphere/ChamberBackground.jsx'

export default function TombStory() {
  const meta        = useStore(s => s.meta)
  const monster     = useStore(s => s.activeMonster)
  const planet      = useStore(s => s.activePlanet)
  const status      = useStore(s => s.fightStatus)
  const beginFight  = useStore(s => s.beginFight)
  const abandon     = useStore(s => s.abandonFight)
  const accent = planet?.accent ?? '#6ee7b7'

  if (status === 'loading') {
    return <Center><p className="text-violet-400 animate-pulse tracking-[0.3em] text-sm">UNSEALING THE TOMB…</p></Center>
  }
  if (status === 'unwritten') {
    return (
      <Center>
        <div className="text-center">
          <div className="text-4xl mb-4">🪶</div>
          <p className="text-slate-300 mb-1">This tomb is still sealed.</p>
          <p className="text-slate-500 text-sm mb-6">No trial has been written for <span className="text-slate-300">{monster?.label}</span> yet.</p>
          <button onClick={abandon} className="text-violet-400 text-sm hover:text-violet-300">← Back to the ruins</button>
        </div>
      </Center>
    )
  }

  const tomb = meta?.tomb
  return (
    <Center planetId={planet?.id}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-w-2xl w-full">
        <div className="ui-label text-[10px] mb-2 text-center" style={{ color: accent }}>You enter the tomb</div>
        <h2 className="concept-name text-3xl text-center text-amber-50 mb-2" style={{ textShadow: `0 0 24px ${accent}44` }}>
          {tomb?.title ?? monster?.label}
        </h2>
        {meta?.concept && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="concept-name text-center text-sm mb-8" style={{ color: accent, letterSpacing: '0.2em' }}>
            ⟡ {meta.concept} ⟡
          </motion.div>
        )}
        <div className="space-y-5 mb-12">
          {(tomb?.story ?? []).map((p, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.5, duration: 0.9 }}
              className="story-text text-slate-300 text-lg leading-relaxed text-center">
              {p}
            </motion.p>
          ))}
        </div>
        <div className="flex justify-center gap-3">
          <button onClick={beginFight}
            className="px-8 py-3 rounded-xl font-medium text-sm text-white transition-transform hover:scale-105 active:scale-95"
            style={{ background: `linear-gradient(135deg, ${accent}, #4f46e5)`, boxShadow: `0 0 24px ${accent}44` }}>
            Face the lock →
          </button>
          <button onClick={abandon} className="px-6 py-3 rounded-xl font-medium text-sm text-slate-400 border border-slate-700 hover:bg-slate-800/60">
            Retreat
          </button>
        </div>
      </motion.div>
    </Center>
  )
}

function Center({ children, planetId }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-8" style={{ background: '#0a0806' }}>
      <ChamberBackground planetId={planetId} />
      {children}
    </div>
  )
}
