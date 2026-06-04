import { useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../lib/useReducedMotion.js'
import { Glyph } from '../lib/glyphs.jsx'

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

// The .md loot card text has hard line-wraps at ~80 chars for file formatting.
// Collapse single newlines into spaces so the text flows as prose on screen.
// Double newlines (actual paragraph breaks) are preserved as breaks.
const flowText = (s) => s?.replace(/\n(?!\n)/g, ' ').trim() ?? ''

function ParchmentNoise() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ mixBlendMode: 'multiply', opacity: 0.12 }}>
      <filter id="parchNoise"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#parchNoise)" />
    </svg>
  )
}

export default function LootDrop({ arc, meta, monster, sin, tier, accent = '#a78bfa', onCollect }) {
  const reduced = useReducedMotion()
  const [showCode, setShowCode] = useState(false)
  const insight = arc?.insight
  const expert  = tier === 'expert'

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6 overflow-y-auto"
      style={{ background: 'radial-gradient(circle at 50% 40%, rgba(40,28,12,0.55), rgba(5,4,3,0.96))' }}>

      {/* warm golden flash on arrival */}
      {!reduced && (
        <motion.div className="fixed inset-0 pointer-events-none" style={{ background: '#f5c563' }}
          initial={{ opacity: 0.5 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} />
      )}

      <motion.div
        initial={reduced ? { opacity: 0 } : { y: 130, opacity: 0, rotate: -2, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 130, damping: 18 }}
        className="w-full max-w-xl"
      >
        <div className="text-center mb-5">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="ui-label text-sm text-amber-300" style={{ textShadow: '0 0 18px rgba(245,197,99,0.6)' }}>
            ✦ The vault yields ✦
          </motion.div>
          <div className="concept-name text-amber-100/70 text-sm mt-1">{meta?.concept} — {cap(sin)} form</div>
        </div>

        {/* parchment card */}
        <div className="relative rounded-md overflow-hidden"
          style={{
            background: 'linear-gradient(160deg, #d8bc86 0%, #c8a96e 45%, #b8985c 100%)',
            border: '1px solid #3a2a16',
            boxShadow: 'inset 0 0 70px rgba(70,40,12,0.55), inset 0 0 0 6px rgba(58,42,22,0.25), 0 30px 70px -20px rgba(0,0,0,0.85)',
            padding: '2.5rem',
          }}>
          <ParchmentNoise />

          {/* watermark glyph */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Glyph keyName={monster?.key} size={260} color="#3b2a17" opacity={0.07} />
          </div>

          <div className="relative">
            <div className="ui-label text-[10px] mb-4" style={{ color: '#6b4a1e' }}>Loot Card · {meta?.pattern}</div>
            <p className="story-text mb-7" style={{ color: '#34240f', fontSize: 18 }}>
              {flowText(arc?.sections?.lootCard)}
            </p>

            {insight && (
              <div className="pt-5" style={{ borderTop: '1px solid rgba(58,42,22,0.35)' }}>
                <div className="ui-label text-[10px] mb-2" style={{ color: '#6b4a1e' }}>
                  {expert ? 'Confirmed' : 'Senior insight'} — Level {insight.level}: {insight.title}
                </div>
                <p className="story-text" style={{ color: '#4a3417', fontSize: 16 }}>{insight.text}</p>
              </div>
            )}

            <button onClick={() => setShowCode(v => !v)} className="mt-6 ui-label text-[10px] transition-colors" style={{ color: '#6b4a1e' }}>
              {showCode ? '▾ hide code translation' : '▸ show code translation'}
            </button>
            {showCode && (
              <pre className="code-surface mt-3 p-4 rounded whitespace-pre overflow-x-auto"
                style={{ background: 'rgba(30,20,8,0.9)', color: '#9ae6b4', fontSize: 13, border: '1px solid #3a2a16' }}>
                {arc?.sections?.codeTranslation}
              </pre>
            )}
          </div>
        </div>

        <div className="flex justify-center mt-6">
          <button onClick={onCollect}
            className="ui-label px-8 py-3 rounded-lg text-[12px] text-amber-50 transition-transform hover:scale-105 active:scale-95"
            style={{ background: `linear-gradient(180deg, ${accent}cc, ${accent}88)`, border: `1px solid ${accent}`, boxShadow: `0 0 28px ${accent}55` }}>
            Collect Loot Card ✦
          </button>
        </div>
      </motion.div>
    </div>
  )
}
