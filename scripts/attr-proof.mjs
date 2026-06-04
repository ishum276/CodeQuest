// Proof for Part 5 step 1: the attribute engine updates correctly and fires the right
// observations / titles.
import { processEvent, getAttributes, rankName, computeContext } from '../src/lib/attributeEngine.js'

let fail = 0
const check = (cond, msg, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${msg}${extra ? ' — ' + extra : ''}`); if (!cond) fail++ }

// 1) SOLVE_NO_HINTS raises patternSight (+4) and precision (+2); new sin → breadth (+3)
let p = {}
let r = processEvent(p, { type: 'solve', conceptKey: 'dsa.two-sum', tier: 'beginner',
  hintsUsed: 0, attemptIndex: 2, efficient: false, solveMs: 9e9, isNewSin: true, mastered: false })
let a = getAttributes(r.progress)
check(a.patternSight === 4, 'SOLVE_NO_HINTS: patternSight 0 → 4', `got ${a.patternSight}`)
check(a.precision === 2, 'SOLVE_NO_HINTS: precision 0 → 2', `got ${a.precision}`)
check(a.breadth === 3, 'NEW_SIN_COLLECTED: breadth 0 → 3', `got ${a.breadth}`)
check(r.notifications.some(n => n.key === 'FIRST_SOLVE'), 'fires FIRST_SOLVE observation')
check(r.notifications.some(n => n.key === 'SOLVE_NO_HINTS'), 'fires SOLVE_NO_HINTS observation')

// 2) DEATH then PASS on the same concept → endurance +6 and DEATH_THEN_PASS observation
let r2 = processEvent(r.progress, { type: 'death', conceptKey: 'dsa.binary-search' })
check(r2.notifications.some(n => n.key === 'DEATH_FIRST'), 'first death fires DEATH_FIRST')
const endBefore = getAttributes(r2.progress).endurance
let r3 = processEvent(r2.progress, { type: 'solve', conceptKey: 'dsa.binary-search', tier: 'beginner',
  hintsUsed: 1, attemptIndex: 2, efficient: false, solveMs: 9e9, isNewSin: true, mastered: false })
const endAfter = getAttributes(r3.progress).endurance
check(endAfter - endBefore === 6, 'DEATH_THEN_PASS: endurance +6', `Δ ${endAfter - endBefore}`)
check(r3.notifications.some(n => n.key === 'DEATH_THEN_PASS'), 'fires DEATH_THEN_PASS observation')

// 3) Title: died + solved → "The Wanderer Who Returned"
check(r3.progress.title?.title === 'The Wanderer Who Returned', 'title = The Wanderer Who Returned', r3.progress.title?.title)

// 4) HINT_REQUESTED lowers swiftness, never below 0
let h = processEvent({}, { type: 'hint' })
check(getAttributes(h.progress).swiftness === 0, 'swiftness clamped at 0 (−1 floored)', `${getAttributes(h.progress).swiftness}`)
check(h.notifications.some(n => n.key === 'HINT_FIRST_USE'), 'first hint fires HINT_FIRST_USE')

// 5) EXPERT_SOLVE big gains + EXPERT_FIRST_SOLVE
let e = processEvent({}, { type: 'solve', conceptKey: 'dsa.two-sum', tier: 'expert',
  hintsUsed: 0, attemptIndex: 1, efficient: true, solveMs: 1000, isNewSin: true, mastered: false })
const ea = getAttributes(e.progress)
check(ea.depth >= 8, 'EXPERT_SOLVE: depth ≥ 8', `got ${ea.depth}`)
check(e.notifications.some(n => n.key === 'EXPERT_FIRST_SOLVE'), 'fires EXPERT_FIRST_SOLVE')

// 6) rank thresholds
check(rankName(0) === 'Stone' && rankName(45) === 'Silver' && rankName(100) === "Pair'Veth", 'rank mapping (Stone/Silver/Pair\'Veth)')

// 7) journey log accumulates
check((r3.progress.systemLog?.length ?? 0) > 0, 'systemLog records events', `${r3.progress.systemLog.length} entries`)

console.log(fail === 0 ? '\nATTR PROOF PASSED ✓\n' : `\nATTR PROOF FAILED (${fail}) ✗\n`)
process.exit(fail === 0 ? 0 : 1)
