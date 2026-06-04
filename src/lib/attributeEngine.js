// The Pair'Veth attribute engine. Pure, serializable: takes progress + an event,
// returns the next progress plus any system notifications to display. Everything the
// status screen, titles, and journey log read is produced here.
import { OBSERVATIONS } from './systemObservations.js'
import { evaluateTitle, NO_TITLE } from './titles.js'

export const ATTRS = ['patternSight', 'precision', 'endurance', 'depth', 'swiftness', 'breadth']

export const ATTR_META = {
  patternSight: { label: 'Pattern Sight', color: '#7F77DD', desc: 'How quickly you recognize which algorithm applies.' },
  precision:    { label: 'Precision',     color: '#1D9E75', desc: 'How clean and correct your solutions are.' },
  endurance:    { label: 'Endurance',     color: '#D85A30', desc: 'How you handle the weight of struggle.' },
  depth:        { label: 'Depth',         color: '#378ADD', desc: 'How deeply you understand, not just solve.' },
  swiftness:    { label: 'Swiftness',     color: '#EF9F27', desc: 'How quickly you move through what you understand.' },
  breadth:      { label: 'Breadth',       color: '#D4537E', desc: 'How wide your understanding reaches.' },
}

export const RANKS = ['Stone', 'Copper', 'Iron', 'Bronze', 'Silver', 'Gold', 'Crystal', 'Ancient', "Pair'Veth"]

export function rankIndex(score) {
  const s = Math.max(0, Math.min(100, Math.round(score || 0)))
  if (s <= 10) return 0
  if (s <= 20) return 1
  if (s <= 30) return 2
  if (s <= 40) return 3
  if (s <= 55) return 4
  if (s <= 70) return 5
  if (s <= 83) return 6
  if (s <= 95) return 7
  return 8
}
export const rankName = (score) => RANKS[rankIndex(score)]

// XP events → attribute deltas (verbatim from the brief).
export const EVENT_DELTAS = {
  SOLVE_NO_HINTS:      { patternSight: 4, precision: 2 },
  SOLVE_FIRST_ATTEMPT: { precision: 5, patternSight: 2 },
  SOLVE_WITH_HINT_1:   { patternSight: 1 },
  SOLVE_WITH_HINT_2:   {},
  SOLVE_WITH_MIRROR:   {},
  SOLVE_EFFICIENT:     { depth: 5, swiftness: 3 },
  SOLVE_CORRECT_SLOW:  { depth: 2 },
  DEATH_THEN_PASS:     { endurance: 6 },
  DEATH_NO_RETURN:     { endurance: -1 },
  NEW_SIN_COLLECTED:   { breadth: 3 },
  CONCEPT_MASTERED:    { breadth: 5, depth: 3, patternSight: 3 },
  EXPERT_SOLVE:        { depth: 8, precision: 5, patternSight: 5 },
  FAST_SOLVE:          { swiftness: 4 },
  HINT_REQUESTED:      { swiftness: -1 },
}

const clamp = (v) => Math.max(0, Math.min(100, v))
const emptyAttrs = () => Object.fromEntries(ATTRS.map(a => [a, 0]))

export function getAttributes(progress) {
  return { ...emptyAttrs(), ...(progress?.attributes || {}) }
}
export function ranksOf(attributes) {
  return Object.fromEntries(ATTRS.map(a => [a, rankIndex(attributes[a] || 0)]))
}
export function overallRank(attributes) {
  const rs = Object.values(ranksOf(attributes))
  return rs.reduce((a, b) => a + b, 0) / rs.length
}

function masteredConcepts(progress) {
  return Object.entries(progress?.defeated || {}).filter(([, sins]) => (sins?.length ?? 0) >= 7).map(([k]) => k)
}

// Context for titles / assessment.
export function computeContext(progress) {
  const attrs = getAttributes(progress)
  const ranks = ranksOf(attrs)
  const mastered = masteredConcepts(progress)
  const stats = progress?.stats || { solves: 0, deaths: 0, hintsUsed: 0, wrongSubmits: 0, fastStreak: 0 }
  return {
    attrs, ranks, overallRank: overallRank(attrs),
    stats,
    masteredConcepts: mastered,
    dpConceptsMastered: mastered.filter(k => /(\.dp$|dynamic|knapsack|coin|subsequence)/i.test(k)).length,
    graphConceptsMastered: mastered.filter(k => /(graph|bfs|dfs|tree|dijkstra)/i.test(k)).length,
  }
}

// ── Orchestration ──────────────────────────────────────────────────────────
// evt:
//   { type:'hint' }
//   { type:'death', conceptKey }
//   { type:'giveup', conceptKey }
//   { type:'solve', conceptKey, tier, hintsUsed, attemptIndex, efficient, slow,
//                   solveMs, benchmarkMs, isNewSin, mastered }
export function processEvent(progress, evt) {
  const next = JSON.parse(JSON.stringify(progress || {}))
  next.attributes = getAttributes(next)
  next.stats = { solves: 0, deaths: 0, hintsUsed: 0, wrongSubmits: 0, fastStreak: 0, ...(next.stats || {}) }
  next.firedOnce = next.firedOnce || {}
  next.diedConcepts = next.diedConcepts || {}
  next.systemLog = next.systemLog || []

  const before = { ...next.attributes }
  const xpEvents = []
  const obsKeys = []

  const fireOnce = (flag, key) => { if (!next.firedOnce[flag]) { next.firedOnce[flag] = true; obsKeys.push(key) } }

  if (evt.type === 'hint') {
    xpEvents.push('HINT_REQUESTED')
    next.stats.hintsUsed += 1
    fireOnce('HINT_FIRST_USE', 'HINT_FIRST_USE')

  } else if (evt.type === 'death') {
    next.stats.deaths += 1
    next.stats.wrongSubmits += 1
    if (evt.conceptKey) next.diedConcepts[evt.conceptKey] = true
    fireOnce('DEATH_FIRST', 'DEATH_FIRST')

  } else if (evt.type === 'giveup') {
    xpEvents.push('DEATH_NO_RETURN')
    obsKeys.push('GIVE_UP')

  } else if (evt.type === 'slow') {
    // correct but not efficient — still grows depth, no death, not a wrong answer
    xpEvents.push('SOLVE_CORRECT_SLOW')

  } else if (evt.type === 'solve') {
    next.stats.solves += 1

    // hints
    if (!evt.hintsUsed)            xpEvents.push('SOLVE_NO_HINTS')
    else if (evt.hintsUsed === 1)  xpEvents.push('SOLVE_WITH_HINT_1')
    else if (evt.hintsUsed === 2)  xpEvents.push('SOLVE_WITH_HINT_2')
    else                           xpEvents.push('SOLVE_WITH_MIRROR')

    if (evt.attemptIndex === 1)    xpEvents.push('SOLVE_FIRST_ATTEMPT')
    if (evt.efficient)             xpEvents.push('SOLVE_EFFICIENT')
    if (evt.tier === 'expert')     xpEvents.push('EXPERT_SOLVE')
    if (evt.isNewSin)              xpEvents.push('NEW_SIN_COLLECTED')

    // died on this concept before → endurance reward + clear the mark
    if (evt.conceptKey && next.diedConcepts[evt.conceptKey]) {
      xpEvents.push('DEATH_THEN_PASS')
      obsKeys.push('DEATH_THEN_PASS')
      delete next.diedConcepts[evt.conceptKey]
    }

    // fast solve + streak
    const bench = evt.benchmarkMs ?? 120000
    if (evt.solveMs != null && evt.solveMs <= bench) {
      xpEvents.push('FAST_SOLVE')
      next.stats.fastStreak = (next.stats.fastStreak || 0) + 1
      if (next.stats.fastStreak === 3) obsKeys.push('FAST_SOLVE_THREE_STREAK')
    } else {
      next.stats.fastStreak = 0
    }

    // mastery
    if (evt.mastered) {
      xpEvents.push('CONCEPT_MASTERED')
      obsKeys.push('ALL_SEVEN_SINS', 'CONCEPT_MASTERED')
    }

    // one-shot observations
    fireOnce('FIRST_SOLVE', 'FIRST_SOLVE')
    if (!evt.hintsUsed) fireOnce('SOLVE_NO_HINTS_OBS', 'SOLVE_NO_HINTS')
    if (evt.attemptIndex === 1) obsKeys.push('SOLVE_FIRST_ATTEMPT')
    if (evt.tier === 'expert') fireOnce('EXPERT_FIRST_SOLVE', 'EXPERT_FIRST_SOLVE')
  }

  // apply attribute deltas
  for (const name of xpEvents) {
    const d = EVENT_DELTAS[name] || {}
    for (const k of Object.keys(d)) next.attributes[k] = clamp((next.attributes[k] || 0) + d[k])
  }

  // rank-ups
  const rankUps = []
  for (const a of ATTRS) {
    const bi = rankIndex(before[a]), ai = rankIndex(next.attributes[a])
    if (ai > bi) rankUps.push({ attribute: a, from: RANKS[bi], to: RANKS[ai] })
  }

  // threshold observations (after deltas)
  const ri = ranksOf(next.attributes)
  if (ri.patternSight >= 4) fireOnce('PATTERN_SIGHT_SILVER', 'PATTERN_SIGHT_SILVER')
  if (ri.depth >= 5)        fireOnce('DEPTH_GOLD', 'DEPTH_GOLD')
  if (ri.endurance >= 5)    fireOnce('ENDURANCE_GOLD', 'ENDURANCE_GOLD')
  if (masteredConcepts(next).length >= 2) fireOnce('BREADTH_TWO', 'BREADTH_ALL_SINS_TWO_CONCEPTS')
  if (overallRank(next.attributes) >= 5 && ri.depth >= 4 && ri.patternSight >= 4) fireOnce('GOOGLE_READY', 'GOOGLE_READY')

  // title (re)evaluation
  const prevTitleKey = next.title?.key
  const title = evaluateTitle(computeContext(next))
  const titleChanged = title.key !== (prevTitleKey ?? NO_TITLE.key) && title.key !== 'unnamed'
  next.title = title

  // append to the journey log (most-recent-first handled by the viewer)
  const ts = Date.now()
  const sess = next.sessions || 1
  for (const ru of rankUps) next.systemLog.push({ type: 'rankup', attribute: ru.attribute, from: ru.from, to: ru.to, ts, session: sess })
  if (titleChanged) next.systemLog.push({ type: 'title', from: progress?.title?.title ?? null, to: title.title, ts, session: sess })
  for (const k of obsKeys) next.systemLog.push({ type: 'observation', key: k, ts, session: sess })

  const notifications = obsKeys.map((k, i) => ({ id: `${ts}-${i}`, key: k, text: OBSERVATIONS[k] }))

  return { progress: next, notifications, rankUps, titleChanged }
}
