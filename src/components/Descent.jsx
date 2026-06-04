import { useEffect } from 'react'
import { motion } from 'framer-motion'
import useStore from '../store.js'
import { useReducedMotion } from '../lib/useReducedMotion.js'

function Streaks({ accent }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {Array.from({ length: 40 }).map((_, i) => (
        <motion.div key={i} className="absolute h-px"
          style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`,
                   width: 40 + Math.random() * 160,
                   background: `linear-gradient(90deg, transparent, ${accent})` }}
          initial={{ opacity: 0, scaleX: 0.2 }}
          animate={{ opacity: [0, 0.8, 0], x: [0, 220], scaleX: [0.2, 1.4] }}
          transition={{ duration: 0.8 + Math.random() * 0.6, delay: Math.random() * 0.6,
                        repeat: Infinity, repeatDelay: Math.random() }} />
      ))}
    </div>
  )
}

const HOLD_MS = 2200   // always hold this long — reduced motion just removes the animations

export default function Descent() {
  const activePlanet = useStore(s => s.activePlanet)
  const planetSoul   = useStore(s => s.planetSoul)
  const enterPlanet  = useStore(s => s.enterPlanet)
  const reduced      = useReducedMotion()
  const accent       = activePlanet?.accent ?? '#6ee7b7'

  useEffect(() => {
    // Wait until the soul is loaded, then hold for HOLD_MS.
    // Reset the hold every time planetSoul changes so a slow fetch doesn't eat into the hold.
    if (!planetSoul) return
    const timer = setTimeout(enterPlanet, HOLD_MS)
    return () => clearTimeout(timer)
  }, [planetSoul, enterPlanet])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{ background: '#050a1a' }}>

      {!reduced && <Streaks accent={accent} />}

      {/* atmosphere bloom */}
      <motion.div className="absolute rounded-full"
        style={{ background: `radial-gradient(circle, ${accent}55, transparent 70%)` }}
        initial={{ width: 80, height: 80, opacity: reduced ? 0.6 : 0.4 }}
        animate={reduced ? { opacity: 0.6 } : { width: 1600, height: 1600, opacity: 0.85 }}
        transition={{ duration: reduced ? 0.1 : 2.4, ease: 'easeIn' }} />

      {/* label */}
      <motion.div className="relative text-center"
        initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0.1 : 1 }}>
        <div className="text-xs tracking-[0.4em] uppercase text-slate-400 mb-2">Descending to</div>
        <div className="text-4xl font-bold tracking-wide" style={{ color: accent }}>
          {activePlanet?.label}
        </div>
      </motion.div>
    </div>
  )
}
