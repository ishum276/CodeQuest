// Ancient geometric glyphs. Each concept key maps deterministically to one glyph;
// the glyph is the ONLY identifier shown on a tomb exterior (the concept name is
// hidden until the player steps inside). Add concepts → they auto-assign a glyph.

const G = [
  // 0 — concentric rings + cross
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <circle cx={s / 2} cy={s / 2} r={s * 0.38} />
      <circle cx={s / 2} cy={s / 2} r={s * 0.22} />
      <line x1={s / 2} y1={s * 0.08} x2={s / 2} y2={s * 0.92} />
      <line x1={s * 0.08} y1={s / 2} x2={s * 0.92} y2={s / 2} />
    </g>
  ),
  // 1 — triangle in circle
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <circle cx={s / 2} cy={s / 2} r={s * 0.4} />
      <polygon points={`${s/2},${s*0.16} ${s*0.84},${s*0.74} ${s*0.16},${s*0.74}`} />
      <circle cx={s / 2} cy={s * 0.55} r={s * 0.06} fill={c} />
    </g>
  ),
  // 2 — hexagon with center dot + spokes
  (s, c) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2
      return `${s/2 + Math.cos(a) * s*0.4},${s/2 + Math.sin(a) * s*0.4}`
    }).join(' ')
    return (
      <g stroke={c} fill="none" strokeWidth={s * 0.03}>
        <polygon points={pts} />
        <circle cx={s / 2} cy={s / 2} r={s * 0.08} fill={c} />
        <line x1={s/2} y1={s/2} x2={s/2} y2={s*0.1} />
        <line x1={s/2} y1={s/2} x2={s*0.88} y2={s*0.72} />
        <line x1={s/2} y1={s/2} x2={s*0.12} y2={s*0.72} />
      </g>
    )
  },
  // 3 — rotated square + inner diamond
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <rect x={s*0.2} y={s*0.2} width={s*0.6} height={s*0.6} />
      <polygon points={`${s/2},${s*0.12} ${s*0.88},${s/2} ${s/2},${s*0.88} ${s*0.12},${s/2}`} />
    </g>
  ),
  // 4 — vesica / overlapping circles
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <circle cx={s*0.38} cy={s/2} r={s*0.3} />
      <circle cx={s*0.62} cy={s/2} r={s*0.3} />
      <line x1={s/2} y1={s*0.2} x2={s/2} y2={s*0.8} />
    </g>
  ),
  // 5 — radial spokes (sun)
  (s, c) => {
    const lines = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 4) * i
      return <line key={i} x1={s/2 + Math.cos(a)*s*0.16} y1={s/2 + Math.sin(a)*s*0.16}
                   x2={s/2 + Math.cos(a)*s*0.42} y2={s/2 + Math.sin(a)*s*0.42} />
    })
    return <g stroke={c} fill="none" strokeWidth={s * 0.03}><circle cx={s/2} cy={s/2} r={s*0.14} />{lines}</g>
  },
  // 6 — nested chevrons
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <polyline points={`${s*0.2},${s*0.35} ${s/2},${s*0.62} ${s*0.8},${s*0.35}`} />
      <polyline points={`${s*0.2},${s*0.55} ${s/2},${s*0.82} ${s*0.8},${s*0.55}`} />
      <circle cx={s/2} cy={s*0.24} r={s*0.05} fill={c} />
    </g>
  ),
  // 7 — eye / lens with rays
  (s, c) => (
    <g stroke={c} fill="none" strokeWidth={s * 0.03}>
      <path d={`M ${s*0.14} ${s/2} Q ${s/2} ${s*0.2} ${s*0.86} ${s/2} Q ${s/2} ${s*0.8} ${s*0.14} ${s/2} Z`} />
      <circle cx={s/2} cy={s/2} r={s*0.12} fill={c} />
    </g>
  ),
]

function hashKey(key) {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h
}

export function glyphIndexForKey(key) {
  return hashKey(key) % G.length
}

// A standalone <svg> glyph for a concept key.
export function Glyph({ keyName, size = 48, color = '#f5a623', opacity = 1, className, style }) {
  const idx = glyphIndexForKey(keyName ?? 'x')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className}
      style={{ opacity, ...style }}>
      {G[idx](size, color)}
    </svg>
  )
}

// A decorative glyph by index (for scattering carved marks on walls).
export function GlyphByIndex({ index = 0, size = 48, color = '#8B5E3C', opacity = 1, style }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ opacity, ...style }}>
      {G[index % G.length](size, color)}
    </svg>
  )
}

export const GLYPH_COUNT = G.length
