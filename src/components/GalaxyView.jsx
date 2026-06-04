import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'
import { createGalaxy } from '../pixi/galaxy.js'
import { useReducedMotion } from '../lib/useReducedMotion.js'
import { tierConfig } from '../lib/progression.js'
import AnimatedXP from './AnimatedXP.jsx'
import SystemBadge from './SystemBadge.jsx'

export default function GalaxyView() {
  const mapData       = useStore(s => s.mapData)
  const progress      = useStore(s => s.progress)
  const tier          = useStore(s => s.tier)
  const pendingPlanet = useStore(s => s.pendingPlanet)
  const selectPlanet  = useStore(s => s.selectPlanet)
  const cancelPlanet  = useStore(s => s.cancelPlanet)
  const confirmDescent = useStore(s => s.confirmDescent)
  const openCollection = useStore(s => s.openCollection)

  const reduced   = useReducedMotion()
  const hostRef   = useRef(null)
  const ctrlRef   = useRef(null)
  const [hovered, setHovered] = useState(null)

  const cfg = tierConfig(tier)

  // Boot Pixi once map data is available.
  useEffect(() => {
    if (!mapData || !hostRef.current) return
    let controls
    let alive = true
    createGalaxy(hostRef.current, {
      mapData,
      reducedMotion: reduced,
      onSelectPlanet: (p) => selectPlanet(p),
      onHoverPlanet:  (p) => setHovered(p),
    }).then(c => {
      if (!alive) { c.destroy(); return }
      controls = c
      ctrlRef.current = c
    })
    return () => {
      alive = false
      if (controls) controls.destroy()
      ctrlRef.current = null
    }
  }, [mapData, reduced, selectPlanet])

  // Fly the camera/ship to the pending planet (or back when cancelled).
  useEffect(() => {
    const c = ctrlRef.current
    if (!c) return
    if (pendingPlanet) c.focusPlanet(pendingPlanet)
    else c.resetCamera()
  }, [pendingPlanet])

  const totalCards = Object.values(progress.defeated ?? {}).reduce((n, a) => n + a.length, 0)

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#050a1a' }}>
      <div ref={hostRef} className="absolute inset-0" />

      {/* ── HUD ─────────────────────────────────────────────────────────── */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 flex items-start justify-between p-6 z-10">
        <div>
          <h1 className="text-lg font-bold tracking-[0.3em]"
            style={{ background: 'linear-gradient(90deg,#818cf8,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            GALAXY DSA
          </h1>
          <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: cfg.accent }}>
            {cfg.label} path
          </span>
        </div>

        <div className="flex items-center gap-4 pointer-events-auto">
          <SystemBadge align="right" />
          <div className="text-right">
            <div className="ui-label text-[10px] text-slate-500">XP</div>
            <div className="font-bold leading-none"><AnimatedXP value={progress.xp ?? 0} /></div>
          </div>
          <button
            onClick={openCollection}
            className="ui-label px-4 py-2 rounded-xl text-[11px] border border-violet-700/50 text-violet-200 bg-slate-900/60 hover:bg-slate-800/80 transition-colors"
          >
            ★ Collection <span className="opacity-50">{totalCards}</span>
          </button>
        </div>
      </div>

      {/* ── Hover tooltip ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {hovered && !pendingPlanet && (
          <motion.div
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-center"
          >
            <div className="text-base font-semibold" style={{ color: hovered.locked ? '#64748b' : hovered.accent }}>
              {hovered.label}
            </div>
            <div className="text-xs text-slate-500 tracking-widest uppercase">
              {hovered.locked ? 'Locked — a world yet to wake' : 'Click to chart a course'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Descent confirm ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {pendingPlanet && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-end justify-center pb-16"
            style={{ background: 'radial-gradient(circle at center, transparent 40%, rgba(5,10,26,0.55))' }}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="rounded-2xl px-8 py-6 text-center"
              style={{ background: 'linear-gradient(135deg,#0d1225,#111827)', border: `1px solid ${pendingPlanet.accent}55`, boxShadow: `0 0 40px ${pendingPlanet.accent}22` }}
            >
              <div className="text-xs tracking-[0.3em] uppercase text-slate-500 mb-1">Set a course</div>
              <div className="text-2xl font-bold mb-5" style={{ color: pendingPlanet.accent }}>
                Descend to {pendingPlanet.label}?
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={confirmDescent}
                  className="px-6 py-2.5 rounded-xl font-medium text-sm text-white transition-transform hover:scale-105 active:scale-95"
                  style={{ background: `linear-gradient(135deg, ${pendingPlanet.accent}, #4f46e5)` }}
                >
                  Descend →
                </button>
                <button
                  onClick={cancelPlanet}
                  className="px-6 py-2.5 rounded-xl font-medium text-sm text-slate-400 border border-slate-700 hover:bg-slate-800/60 transition-colors"
                >
                  Stay
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex justify-center z-10">
        <p className="text-slate-700 text-[10px] tracking-[0.3em] uppercase">
          drag to pan · scroll to zoom · the galaxy breathes
        </p>
      </div>
    </div>
  )
}
