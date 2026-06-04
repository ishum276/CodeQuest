import { useState } from 'react'
import { motion } from 'framer-motion'
import useStore from '../store.js'
import { useReducedMotion } from '../lib/useReducedMotion.js'
import ExploreView from './ExploreView.jsx'

// Landing narration backdrop (procedural atmosphere; keyed scene art layers on top).
function SceneBackdrop({ planet, soul }) {
  const accent = planet?.accent ?? '#6ee7b7'
  const [imgOk, setImgOk] = useState(true)
  const sceneUrl = soul?.assets?.scene
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#050a1a' }}>
      {sceneUrl && imgOk && (
        <img src={sceneUrl} alt="" onError={() => setImgOk(false)}
          className="absolute inset-0 w-full h-full object-cover opacity-60" />
      )}
      <div className="absolute inset-0" style={{
        background: `radial-gradient(ellipse at 50% 120%, ${accent}22, transparent 55%), radial-gradient(circle at 70% 10%, ${accent}14, transparent 45%)`,
      }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,10,26,0.4), rgba(5,10,26,0.85))' }} />
    </div>
  )
}

function AmbientMotes({ accent, reduced }) {
  if (reduced) return null
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 22 }).map((_, i) => {
        const size = 2 + Math.random() * 4
        return (
          <motion.div key={i} className="absolute rounded-full"
            style={{ width: size, height: size, left: `${Math.random() * 100}%`, top: '105%', background: accent, opacity: 0.4 }}
            animate={{ y: [0, -window.innerHeight * 1.2], opacity: [0, 0.5, 0], x: [0, (Math.random() - 0.5) * 80] }}
            transition={{ duration: 8 + Math.random() * 8, delay: Math.random() * 8, repeat: Infinity, ease: 'linear' }} />
        )
      })}
    </div>
  )
}

function Narration({ planet, soul, onDone }) {
  const paras = soul?.soul?.narration ?? []
  const [shown, setShown] = useState(1)
  const accent = planet?.accent ?? '#6ee7b7'
  const atEnd = shown >= paras.length

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="text-xs tracking-[0.4em] uppercase mb-8 text-center" style={{ color: accent }}>
          {planet?.label} · {soul?.soul?.aesthetic}
        </motion.div>
        <div className="space-y-6">
          {paras.slice(0, shown).map((p, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="story-text text-slate-200 text-lg md:text-xl leading-relaxed text-center">
              {p}
            </motion.p>
          ))}
        </div>
        <div className="flex justify-center mt-12">
          <button onClick={() => (atEnd ? onDone() : setShown(s => s + 1))}
            className="px-8 py-3 rounded-xl font-medium text-sm transition-transform hover:scale-105 active:scale-95"
            style={{ background: atEnd ? `linear-gradient(135deg, ${accent}, #4f46e5)` : 'transparent',
                     color: atEnd ? '#fff' : accent, border: atEnd ? 'none' : `1px solid ${accent}55` }}>
            {atEnd ? 'Step into the ruins →' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PlanetScene() {
  const planet = useStore(s => s.activePlanet)
  const soul   = useStore(s => s.planetSoul)
  const narrationDone = useStore(s => s.narrationDone)
  const completeNarration = useStore(s => s.completeNarration)
  const reduced = useReducedMotion()
  const accent = planet?.accent ?? '#6ee7b7'

  const hasNarration = (soul?.soul?.narration ?? []).length > 0

  if (narrationDone || !hasNarration) return <ExploreView />

  return (
    <div className="relative min-h-screen">
      <SceneBackdrop planet={planet} soul={soul} />
      <AmbientMotes accent={accent} reduced={reduced} />
      <Narration planet={planet} soul={soul} onDone={completeNarration} />
    </div>
  )
}
