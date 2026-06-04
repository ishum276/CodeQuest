import { useState, useEffect, useRef, useCallback } from 'react'
import { hintConfig } from './progression.js'

// Tracks ONLY the mirror (Act 3). Acts 1 and 2 are story narrative — they are
// revealed progressively in the fight screen as part of the quest, not as hints.
// The mirror is the single real hint: it shows the player the pattern.
// Tier controls whether the mirror can ever surface and how quickly.
export function useHintEngine({ tier, mirror }) {
  const cfg = hintConfig(tier)

  const [mirrorRevealed, setMirrorRevealed] = useState(false)
  const [stuckMs, setStuckMs]               = useState(0)
  const startRef = useRef(Date.now())
  const failsRef = useRef(0)

  // time-based auto-reveal of the mirror
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now()
      setStuckMs(now - startRef.current)
      if (!mirrorRevealed && cfg.mirror && cfg.firstMs !== Infinity) {
        if (now - startRef.current >= cfg.firstMs) setMirrorRevealed(true)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [cfg.mirror, cfg.firstMs, mirrorRevealed])

  // failed-submission trigger
  const onFail = useCallback(() => {
    failsRef.current += 1
    if (!mirrorRevealed && cfg.mirror && failsRef.current >= cfg.failsPerHint) {
      setMirrorRevealed(true)
      failsRef.current = 0
    }
  }, [mirrorRevealed, cfg.mirror, cfg.failsPerHint])

  const requestMirror = useCallback(() => {
    if (cfg.mirror && mirror) setMirrorRevealed(true)
  }, [cfg.mirror, mirror])

  return {
    mirrorRevealed,
    mirrorText:  mirrorRevealed ? mirror : null,
    canReveal:   cfg.mirror && !!mirror && !mirrorRevealed,
    requestMirror,
    onFail,
    stuckMs,
  }
}
