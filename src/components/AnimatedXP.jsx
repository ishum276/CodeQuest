import { useEffect, useRef, useState } from 'react'

// Counts up to the new value over ~600ms and pulses gold when XP increases.
export default function AnimatedXP({ value = 0, className = '' }) {
  const [display, setDisplay] = useState(value)
  const [pulse, setPulse] = useState(false)
  const fromRef = useRef(value)
  const rafRef = useRef(0)

  useEffect(() => {
    const from = fromRef.current
    const to = value
    if (from === to) return
    if (to > from) { setPulse(true); setTimeout(() => setPulse(false), 700) }

    const start = performance.now()
    const dur = 600
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(from + (to - from) * eased))
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
      else fromRef.current = to
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [value])

  return (
    <span className={className} style={{
      color: pulse ? '#fde68a' : '#fcd34d',
      textShadow: pulse ? '0 0 16px rgba(253,224,71,0.9)' : 'none',
      transform: pulse ? 'scale(1.25)' : 'scale(1)',
      display: 'inline-block', transition: 'transform 0.3s ease, color 0.3s ease, text-shadow 0.3s ease',
    }}>
      {display}
    </span>
  )
}
