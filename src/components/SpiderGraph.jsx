import { motion } from 'framer-motion'
import { ATTRS, ATTR_META, RANKS, rankIndex, overallRank } from '../lib/attributeEngine.js'

const deg2rad = (d) => (d * Math.PI) / 180

function axisPoint(cx, cy, R, i, frac) {
  const ang = deg2rad(-90 + i * 60)
  return [cx + Math.cos(ang) * R * frac, cy + Math.sin(ang) * R * frac]
}

function hexPoints(cx, cy, R, frac) {
  return ATTRS.map((_, i) => axisPoint(cx, cy, R, i, frac).join(',')).join(' ')
}

function dominantColor(attributes) {
  const o = overallRank(attributes)
  if (o < 3) return '#6b7a99'   // Stone–Iron: dim grey-blue
  if (o < 5) return '#d9a441'   // Bronze–Silver: amber
  if (o < 7) return '#f0b429'   // Gold–Crystal: warm gold
  return '#f5a623'              // Ancient+: torch amber
}

export default function SpiderGraph({ attributes = {}, size = 320, showLabels = true, showRanks = true, animate = true, minimal = false }) {
  const pad = showLabels ? 56 : minimal ? 2 : 12
  const cx = size / 2, cy = size / 2
  const R = size / 2 - pad
  const color = dominantColor(attributes)

  const fillPoints = ATTRS.map((a, i) => {
    const frac = rankIndex(attributes[a] || 0) / 8
    return axisPoint(cx, cy, R, i, Math.max(frac, 0.02)).join(',')
  }).join(' ')

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* rings */}
      {!minimal && [1, 2, 3, 4, 5, 6, 7, 8].map(k => (
        <polygon key={k} points={hexPoints(cx, cy, R, k / 8)} fill="none"
          stroke="#3a2c1e" strokeWidth={0.7} opacity={k === 8 ? 0.7 : 0.35} />
      ))}
      {/* axes */}
      {!minimal && ATTRS.map((a, i) => {
        const [x, y] = axisPoint(cx, cy, R, i, 1)
        return <line key={a} x1={cx} y1={cy} x2={x} y2={y} stroke="#3a2c1e" strokeWidth={0.7} opacity={0.5} />
      })}

      {/* filled attribute polygon */}
      <motion.polygon
        points={fillPoints} pathLength={1}
        fill={color} fillOpacity={0.4} stroke={color} strokeWidth={minimal ? 1.5 : 2}
        strokeDasharray="1"
        initial={animate ? { strokeDashoffset: 1, fillOpacity: 0 } : false}
        animate={animate ? { strokeDashoffset: 0, fillOpacity: 0.4 } : false}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
        style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
      />

      {/* labels + per-axis rank */}
      {showLabels && ATTRS.map((a, i) => {
        const [lx, ly] = axisPoint(cx, cy, R + 26, i, 1)
        const [rx, ry] = axisPoint(cx, cy, R, i, rankIndex(attributes[a] || 0) / 8)
        return (
          <g key={a}>
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
              className="ui-label" fontSize={9} fill={ATTR_META[a].color}>
              {ATTR_META[a].label}
            </text>
            {showRanks && (
              <>
                <circle cx={rx} cy={ry} r={2.5} fill={ATTR_META[a].color} />
                <text x={lx} y={ly + 11} textAnchor="middle" fontSize={8} fill="#a8957a" opacity={0.8}>
                  {RANKS[rankIndex(attributes[a] || 0)]}
                </text>
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}
