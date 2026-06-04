import { useState } from 'react'
import { GlyphByIndex } from '../../lib/glyphs.jsx'

// Procedural ancient-chamber backdrop for the fight screen. Stone texture, a living
// torch on the left wall, creeping vines, and faint carved glyphs. If real art exists
// at /planets/<id>/chamber.png it layers on top and overrides automatically.

function StoneNoise() {
  // SVG turbulence as a soft grain overlay.
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ mixBlendMode: 'overlay', opacity: 0.5 }}>
      <filter id="chamberNoise">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#chamberNoise)" />
    </svg>
  )
}

function Torch() {
  return (
    <div className="absolute pointer-events-none" style={{ left: '5%', top: '14%' }}>
      {/* warm light wash reaching into the room */}
      <div className="absolute torch-glow" style={{
        left: -260, top: -200, width: 900, height: 900,
        background: 'radial-gradient(circle, rgba(245,166,35,0.16) 0%, rgba(245,166,35,0.05) 32%, transparent 60%)',
        filter: 'blur(6px)',
      }} />
      {/* bracket */}
      <div style={{ position: 'absolute', left: 10, top: 38, width: 8, height: 46, background: 'linear-gradient(#2c2117,#140f0a)', borderRadius: 3 }} />
      {/* outer glow */}
      <div className="absolute torch-glow" style={{
        left: -34, top: -30, width: 96, height: 110,
        background: 'radial-gradient(circle, rgba(245,166,35,0.55), transparent 70%)', filter: 'blur(8px)',
      }} />
      {/* flame */}
      <div className="torch-flame absolute" style={{
        left: '50%', top: 0, width: 26, height: 56,
        background: 'radial-gradient(ellipse at 50% 70%, #fff6cf 0%, #f5a623 38%, #c2410c 70%, transparent 80%)',
        borderRadius: '50% 50% 48% 48% / 64% 64% 40% 40%',
        boxShadow: '0 0 18px 6px rgba(245,166,35,0.5)',
      }} />
      {/* inner flame core */}
      <div className="torch-flame absolute" style={{
        left: '50%', top: 14, width: 12, height: 30, animationDelay: '0.12s',
        background: 'radial-gradient(ellipse at 50% 70%, #fffdf2 0%, #ffd56b 55%, transparent 80%)',
        borderRadius: '50% 50% 48% 48% / 64% 64% 40% 40%',
      }} />
    </div>
  )
}

function Vines() {
  const leaf = (x, y, r, c) => <circle cx={x} cy={y} r={r} fill={c} opacity="0.8" />
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 1000 700">
      {/* top-left creeper */}
      <g className="vine-sway">
        <path d="M -10 -10 C 80 60, 40 140, 120 200 S 90 320, 160 380" fill="none" stroke="#16341f" strokeWidth="6" opacity="0.85" />
        <path d="M -10 -10 C 80 60, 40 140, 120 200 S 90 320, 160 380" fill="none" stroke="#1f4d2e" strokeWidth="2.5" opacity="0.7" />
        {leaf(70, 90, 8, '#1f4d2e')}{leaf(110, 170, 7, '#16341f')}{leaf(135, 250, 8, '#1f4d2e')}{leaf(150, 340, 6, '#16341f')}
      </g>
      {/* bottom-left creeper */}
      <g className="vine-sway" style={{ animationDelay: '2s' }}>
        <path d="M -10 710 C 120 660, 60 560, 180 540 S 120 470, 240 470" fill="none" stroke="#16341f" strokeWidth="6" opacity="0.85" />
        {leaf(90, 640, 8, '#1f4d2e')}{leaf(150, 560, 7, '#16341f')}{leaf(210, 500, 8, '#1f4d2e')}
      </g>
    </svg>
  )
}

function CarvedGlyphs() {
  const marks = [
    { i: 0, x: '22%', y: '20%', s: 64 }, { i: 3, x: '36%', y: '64%', s: 52 },
    { i: 5, x: '14%', y: '50%', s: 48 }, { i: 2, x: '44%', y: '34%', s: 40 },
    { i: 6, x: '8%',  y: '76%', s: 44 }, { i: 7, x: '30%', y: '84%', s: 36 },
  ]
  return (
    <div className="absolute inset-0 pointer-events-none">
      {marks.map((m, k) => (
        <div key={k} className="absolute" style={{ left: m.x, top: m.y }}>
          <GlyphByIndex index={m.i} size={m.s} color="#8B5E3C" opacity={0.07} />
        </div>
      ))}
    </div>
  )
}

export default function ChamberBackground({ planetId = 'dsa' }) {
  const [hasArt, setHasArt] = useState(true)
  const artUrl = `/planets/${planetId}/chamber.png`

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* base stone */}
      <div className="absolute inset-0" style={{
        background:
          'radial-gradient(ellipse at 18% 28%, #241a12 0%, #140f0a 42%, #0a0806 78%),' +
          'radial-gradient(circle at 80% 70%, #0c0a07 0%, #080604 70%)',
      }} />
      {/* amber mineral veins */}
      <div className="absolute inset-0" style={{
        background:
          'radial-gradient(circle at 12% 30%, rgba(139,94,60,0.18), transparent 24%),' +
          'radial-gradient(circle at 30% 60%, rgba(139,94,60,0.10), transparent 20%),' +
          'radial-gradient(circle at 6% 70%, rgba(139,94,60,0.12), transparent 22%)',
      }} />
      <StoneNoise />
      <CarvedGlyphs />
      <Vines />
      <Torch />
      {/* deep shadow on the right — the torch doesn't reach the editor */}
      <div className="absolute inset-y-0 right-0 w-3/5" style={{
        background: 'linear-gradient(90deg, transparent, rgba(4,3,2,0.55) 55%, rgba(4,3,2,0.82))',
      }} />

      {/* real-art override */}
      {hasArt && (
        <img src={artUrl} alt="" onError={() => setHasArt(false)}
          className="absolute inset-0 w-full h-full object-cover" />
      )}
    </div>
  )
}
