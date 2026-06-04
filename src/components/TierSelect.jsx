import { motion } from 'framer-motion'
import useStore from '../store.js'
import { TIERS } from '../lib/progression.js'

const ORDER = ['beginner', 'intermediate', 'expert']

export default function TierSelect() {
  const chooseTier = useStore(s => s.chooseTier)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'radial-gradient(circle at 50% 30%, #0d1430, #050a1a 70%)' }}>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold tracking-[0.2em] mb-3"
          style={{ background: 'linear-gradient(90deg,#818cf8,#a78bfa,#6ee7b7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          GALAXY DSA
        </h1>
        <p className="text-slate-400 text-sm tracking-wide">
          Discover the algorithm before it is ever named. Choose how the galaxy meets you.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-5 max-w-4xl w-full">
        {ORDER.map((id, i) => {
          const t = TIERS[id]
          return (
            <motion.button
              key={id}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 200, damping: 24 }}
              whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.98 }}
              onClick={() => chooseTier(id)}
              className="text-left rounded-2xl p-7 h-full"
              style={{ background: 'linear-gradient(150deg,#0d1225,#111827)', border: `1px solid ${t.accent}40`, boxShadow: `0 0 30px ${t.accent}12` }}
            >
              <div className="text-xs tracking-[0.3em] uppercase mb-2" style={{ color: t.accent }}>
                {id === 'beginner' ? 'I — ' : id === 'intermediate' ? 'II — ' : 'III — '}{t.label}
              </div>
              <div className="h-px w-full mb-4" style={{ background: `${t.accent}30` }} />
              <p className="text-slate-300 text-sm leading-relaxed">{t.blurb}</p>
              <div className="mt-6 text-xs font-medium" style={{ color: t.accent }}>
                Begin this path →
              </div>
            </motion.button>
          )
        })}
      </div>

      <p className="text-slate-600 text-xs mt-10 tracking-widest">
        Your choice shapes the world, the guidance, and the depth of every insight.
      </p>
    </div>
  )
}
