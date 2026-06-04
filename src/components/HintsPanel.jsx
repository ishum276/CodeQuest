import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from '../lib/useReducedMotion.js'

// The mirror reveal: dims the screen, carves the text in word-by-word, dust drifts.
// This only fires for Act 3 (the single real hint).
const MIRROR_FRAMING = 'The vault speaks clearly now…'
const SILENCE = 'The ruins grow silent. Some locks only open from within.'

function MirrorText({ text, animate, accent, reduced }) {
  const words = text.split(/\s+/)
  const [glow, setGlow] = useState(animate)
  useEffect(() => {
    if (!animate) return
    const t = setTimeout(() => setGlow(false), 3000)
    return () => clearTimeout(t)
  }, [animate])

  const glowColor   = '#ffd56b'
  const textShadow  = glow ? `0 0 14px ${glowColor}cc, 0 0 4px ${glowColor}` : '0 1px 8px rgba(0,0,0,0.6)'
  const container   = { hidden: {}, show: { transition: { staggerChildren: reduced ? 0 : 0.08 } } }
  const word        = { hidden: { opacity: 0, y: 6, filter: 'blur(3px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4 } } }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="relative rounded-xl p-4" style={{ background: 'rgba(10,8,6,0.55)', border: `1px solid ${glowColor}33` }}>
      <div className="story-text italic mb-2" style={{ color: glowColor, fontSize: 14, opacity: 0.85 }}>
        {MIRROR_FRAMING}
      </div>
      <motion.p className="story-text text-amber-100/85"
        style={{ textShadow, transition: 'text-shadow 3s ease' }}
        variants={animate ? container : undefined}
        initial={animate ? 'hidden' : false}
        animate={animate ? 'show' : false}>
        {animate
          ? words.map((w, i) => <motion.span key={i} variants={word} style={{ display: 'inline-block', marginRight: '0.28em' }}>{w}</motion.span>)
          : text}
      </motion.p>
      {animate && !reduced && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="absolute rounded-full"
              style={{ left: `${15 + i * 17}%`, bottom: 14, width: 3, height: 3, background: glowColor,
                       animation: `dust-rise ${1 + i * 0.2}s ease-out ${0.3 + i * 0.15}s forwards`, opacity: 0 }} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

export default function HintsPanel({ hintEngine, accent, expert }) {
  const { mirrorRevealed, mirrorText, canReveal, requestMirror, stuckMs } = hintEngine
  const reduced = useReducedMotion()
  const prevRevealed = useRef(false)
  const [dim, setDim] = useState(false)
  const [silenced, setSilenced] = useState(false)
  const secs = Math.floor(stuckMs / 1000)

  // dim the world when the mirror first surfaces
  useEffect(() => {
    if (mirrorRevealed && !prevRevealed.current) {
      setDim(true)
      const t = setTimeout(() => setDim(false), reduced ? 300 : 1700)
      prevRevealed.current = true
      return () => clearTimeout(t)
    }
  }, [mirrorRevealed, reduced])

  const onStuck = () => {
    if (canReveal) requestMirror()
    else if (expert && !silenced) setSilenced(true)
  }

  return (
    <div className="relative">
      <AnimatePresence>
        {dim && (
          <motion.div className="fixed inset-0 z-30 pointer-events-none" style={{ background: '#000' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.38, 0.28, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.3 : 1.7, times: [0, 0.18, 0.6, 1] }} />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-3">
        <div className="ui-label text-[10px] text-amber-700/70">The ruins watch</div>
        <div className="text-[10px] text-amber-900/70 font-mono">{secs}s</div>
      </div>

      <div className="relative z-40 space-y-4">
        <AnimatePresence>
          {mirrorRevealed && mirrorText && (
            <MirrorText key="mirror" text={mirrorText} animate={!prevRevealed.current || dim}
              accent={accent} reduced={reduced} />
          )}
        </AnimatePresence>

        {!mirrorRevealed && !silenced && (
          <p className="story-text text-amber-200/40 italic text-sm">
            {expert
              ? 'No guidance comes. The lock expects mastery.'
              : 'The ruins are silent. Struggle, and the mirror will surface.'}
          </p>
        )}

        {silenced && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="story-text italic text-sm" style={{ color: accent }}>
            {SILENCE}
          </motion.p>
        )}

        {(canReveal || (expert && !silenced && !mirrorRevealed)) && (
          <button onClick={onStuck}
            className="ui-label text-[10px] text-amber-200/60 hover:text-amber-200/90 transition-colors rounded-lg px-3 py-2"
            style={{ border: '1px solid rgba(139,94,60,0.4)' }}>
            🔦 I'm stuck — ask the ruins
          </button>
        )}

        {mirrorRevealed && (
          <p className="text-amber-900/60 text-xs">The mirror has spoken.</p>
        )}
      </div>
    </div>
  )
}
