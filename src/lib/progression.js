// The three-tier system. A tier is not just difficulty — it controls THREE levers
// together: how much of the world starts unlocked, how much the story guides, and
// how deep the surfaced insight is. Same content serves every tier.

export const TIERS = {
  beginner: {
    id:             'beginner',
    label:          'Beginner',
    blurb:          'The world reveals itself one node at a time. Full story, a guide shows you the mirror, and every insight starts at its simplest truth.',
    storyDifficulty:'beginner',     // → insightLadder level 1 (mechanic)
    showMirror:     true,
    stripStory:     false,
    accent:         '#6ee7b7',
  },
  intermediate: {
    id:             'intermediate',
    label:          'Intermediate',
    blurb:          'Every foundation is open from the start; the rest is earned. Full story, the mirror still shown, deeper trade-off insight.',
    storyDifficulty:'intermediate', // → insightLadder level 2 (why)
    showMirror:     true,
    stripStory:     false,
    accent:         '#818cf8',
  },
  expert: {
    id:             'expert',
    label:          'Expert',
    blurb:          'The whole galaxy is open. Story stripped to the constraint, the mirror withheld — every fight is a puzzle. The L4 insight lands only after you solve it.',
    storyDifficulty:'hard',         // → insightLadder level 4 (L4 reality)
    showMirror:     false,
    stripStory:     true,
    accent:         '#f472b6',
  },
}

export function tierConfig(tier) {
  return TIERS[tier] ?? TIERS.beginner
}

// Acts-as-timed-hints: when scaffolding drips in. A fast solver sees few or none.
//  - beginner:     hints come readily; the mirror (Act 3) is available.
//  - intermediate: hints later; mirror available.
//  - expert:       no time-based hints (explicit button / repeated fails only);
//                  the mirror is WITHHELD entirely.
export const HINT_CONFIG = {
  beginner:     { firstMs: 30000, intervalMs: 30000, failsPerHint: 1, mirror: true  },
  intermediate: { firstMs: 60000, intervalMs: 45000, failsPerHint: 2, mirror: true  },
  expert:       { firstMs: Infinity, intervalMs: Infinity, failsPerHint: 3, mirror: false },
}

export function hintConfig(tier) {
  return HINT_CONFIG[tier] ?? HINT_CONFIG.beginner
}

// Has this monster been defeated at least once (any sin collected)?
export function isDefeated(defeated, key) {
  return (defeated?.[key]?.length ?? 0) > 0
}

// Core unlock rule. Same content, the tier only changes what STARTS unlocked.
//  - expert:       everything unlocked immediately, gating ignored.
//  - intermediate: all "foundational" nodes unlocked from start; rest via prereqs.
//  - beginner:     only foundational ENTRY nodes (no prereqs) unlocked; rest via prereqs.
export function isUnlocked(node, tier, defeated) {
  if (tier === 'expert') return true

  const prereqs     = node.prerequisites ?? []
  const prereqsDone = prereqs.every(k => isDefeated(defeated, k))

  if (tier === 'intermediate') {
    if (node.tier === 'foundational') return true
    return prereqsDone
  }

  // beginner
  if (prereqs.length === 0) return node.tier === 'foundational'
  return prereqsDone
}

// Human-readable prerequisite list for a locked node (for hover tooltips).
export function prereqLabels(node, mapData) {
  const labelOf = (key) => {
    for (const p of mapData?.planets ?? []) {
      const m = (p.monsters ?? []).find(x => x.key === key)
      if (m) return m.label
    }
    return key
  }
  return (node.prerequisites ?? []).map(labelOf)
}
