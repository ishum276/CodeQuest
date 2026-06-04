import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'
import { createExplore } from '../pixi/explore.js'
import { useReducedMotion } from '../lib/useReducedMotion.js'
import SurfaceBackground from './atmosphere/SurfaceBackground.jsx'
import AnimatedXP from './AnimatedXP.jsx'
import SystemBadge from './SystemBadge.jsx'

export default function ExploreView() {
  const planet      = useStore(s => s.activePlanet)
  const progress    = useStore(s => s.progress)
  const tier        = useStore(s => s.tier)
  const tombLayout  = useStore(s => s.tombLayout)
  const checkpoint  = useStore(s => s.checkpoint)
  const respawnTick = useStore(s => s.respawnTick)
  const enterTomb   = useStore(s => s.enterTomb)
  const leavePlanet = useStore(s => s.leavePlanet)
  const openCollection = useStore(s => s.openCollection)

  const reduced = useReducedMotion()
  const hostRef = useRef(null)
  const ctrlRef = useRef(null)
  const [approach, setApproach] = useState(null)
  const [vignette, setVignette] = useState(false)
  const accent = planet?.accent ?? '#6ee7b7'

  useEffect(() => {
    if (!planet || !hostRef.current) return
    let controls, alive = true
    createExplore(hostRef.current, {
      tombLayout, planet, progress, tier,
      reducedMotion: reduced,
      spawn: checkpoint,
      onEnterTomb: (node) => {
        // the archway swallows the screen, then the tomb opens
        setVignette(true)
        setTimeout(() => enterTomb(node), reduced ? 100 : 520)
      },
      onApproach: (a) => setApproach(a),
    }).then(c => { if (!alive) { c.destroy(); return } controls = c; ctrlRef.current = c })
    return () => { alive = false; controls?.destroy(); ctrlRef.current = null }
  }, [planet, reduced, progress, tombLayout])

  useEffect(() => { if (respawnTick > 0) ctrlRef.current?.respawn(checkpoint) }, [respawnTick])

  const prompt = approach && (approach.locked
    ? { text: 'Sealed. Another tomb must fall before this one opens.', locked: true }
    : { text: 'An unopened tomb. Step closer to enter.', locked: false })

  const totalCards = Object.values(progress.defeated ?? {}).reduce((n, a) => n + a.length, 0)

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ cursor: 'crosshair' }}>
      <SurfaceBackground planetId={planet?.id} accent={accent} />
      <div ref={hostRef} className="absolute inset-0" />

      {/* eyes adjusting to torchlight */}
      {!reduced && (
        <motion.div className="absolute inset-0 z-30 pointer-events-none" style={{ background: '#fff' }}
          initial={{ opacity: 0.85 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      )}

      {/* HUD */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 flex items-start justify-between p-6 z-20">
        <div className="pointer-events-auto flex items-center gap-5">
          <div>
            <div className="ui-label text-[10px]" style={{ color: accent }}>{planet?.label} · the ruins</div>
            <button onClick={leavePlanet} className="ui-label text-[10px] text-amber-200/50 hover:text-amber-200/90 transition-colors mt-1">← Leave for orbit</button>
          </div>
          <SystemBadge />
        </div>
        <div className="flex items-center gap-4 pointer-events-auto">
          <div className="text-right"><div className="ui-label text-[10px] text-amber-700/70">XP</div><div className="font-bold leading-none"><AnimatedXP value={progress.xp ?? 0} /></div></div>
          <button onClick={openCollection} className="ui-label text-[10px] px-4 py-2 rounded-xl text-amber-200/80 hover:text-amber-100 transition-colors" style={{ border: '1px solid rgba(139,94,60,0.45)', background: 'rgba(10,8,6,0.5)' }}>
            ★ <span className="opacity-60">{totalCards}</span>
          </button>
        </div>
      </div>

      {/* approach prompt (no concept name revealed) */}
      <AnimatePresence>
        {prompt && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 z-20">
            <div className="story-text px-5 py-2.5 rounded-xl text-center"
              style={{ background: 'rgba(10,8,6,0.85)', border: `1px solid ${prompt.locked ? '#4a3a2a' : accent}66`,
                       color: prompt.locked ? '#a8a29e' : '#f5ecd8', fontSize: 16 }}>
              {prompt.locked ? '🔒 ' : '⌂ '}{prompt.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center z-20">
        <p className="ui-label text-amber-900/70 text-[10px]">click to walk · reach a tomb to enter</p>
      </div>

      {/* tomb-entry vignette */}
      <AnimatePresence>
        {vignette && (
          <motion.div className="absolute inset-0 z-40 pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
            style={{ background: 'radial-gradient(circle at center, transparent 0%, transparent 20%, rgba(5,4,3,0.97) 75%)' }} />
        )}
      </AnimatePresence>
    </div>
  )
}
