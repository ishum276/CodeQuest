import { useState, useMemo } from 'react'
import { useReducedMotion } from '../../lib/useReducedMotion.js'

// Procedural night surface for the explore view. Sky, moon, stars, stone ground,
// ground fog, and drifting fireflies. Overridden by /planets/<id>/surface.png if present.
export default function SurfaceBackground({ planetId = 'dsa', accent = '#6ee7b7' }) {
  const reduced = useReducedMotion()
  const [hasArt, setHasArt] = useState(true)
  const artUrl = `/planets/${planetId}/surface.png`

  const stars = useMemo(() => Array.from({ length: 70 }, () => ({
    x: Math.random() * 100, y: Math.random() * 60, s: Math.random() * 1.6 + 0.4, o: Math.random() * 0.6 + 0.2,
  })), [])
  const flies = useMemo(() => Array.from({ length: 11 }, () => ({
    x: Math.random() * 100, y: 62 + Math.random() * 32, d: 6 + Math.random() * 8, delay: Math.random() * 6,
  })), [])

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#0d1117' }}>
      {/* sky */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #0d1117 0%, #131a2a 45%, #1a1f2e 64%, #120d0a 64%, #1a1410 100%)' }} />

      {/* moon */}
      <div className="absolute" style={{ left: '74%', top: '12%' }}>
        <div className="rounded-full" style={{ width: 70, height: 70, background: 'radial-gradient(circle at 38% 38%, #f4f1e4, #cfc8b0 60%, #9aa0ad)', boxShadow: '0 0 60px 18px rgba(220,225,235,0.18)' }} />
      </div>

      {/* stars */}
      {stars.map((st, i) => (
        <div key={i} className="absolute rounded-full" style={{
          left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, background: '#cdd6ff', opacity: st.o,
        }} />
      ))}

      {/* ground texture sheen */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: '40%', background: 'radial-gradient(ellipse at 50% 120%, rgba(139,94,60,0.12), transparent 60%)' }} />

      {/* ground fog */}
      <div className="absolute inset-x-0" style={{ bottom: 0, height: '26%', background: 'linear-gradient(180deg, transparent, rgba(200,210,225,0.06) 60%, rgba(200,210,225,0.10))' }} />

      {/* fireflies */}
      {!reduced && flies.map((f, i) => (
        <div key={i} className="absolute rounded-full" style={{
          left: `${f.x}%`, top: `${f.y}%`, width: 4, height: 4, background: '#f5c563',
          boxShadow: '0 0 8px 2px rgba(245,197,99,0.7)',
          animation: `firefly-drift ${f.d}s ease-in-out ${f.delay}s infinite`,
        }} />
      ))}

      {/* real-art override */}
      {hasArt && (
        <img src={artUrl} alt="" onError={() => setHasArt(false)} className="absolute inset-0 w-full h-full object-cover" />
      )}
    </div>
  )
}
