// Title evaluation. The player does not choose a title — the ruins assign one. Ranks
// are 0-8 (Stone..Pair'Veth). Evaluated most-advanced first; the highest earned wins.
// Title strings are authored content — used verbatim.

const T = (key, title, earned, test) => ({ key, title, earned, test })

const TITLES = [
  T('pairveth', "Pair'Veth",
    "The ruins have nothing left to teach you. You have become what they were trying to preserve.",
    (c) => Object.values(c.ranks).every(r => r >= 8)),

  T('what_pairveth_knew', "What the Pair'Veth Knew",
    "You are no longer learning. You are recovering what was lost.",
    (c) => c.overallRank >= 5 && c.ranks.depth >= 5),

  T('heir', "Heir to Pair'Veth",
    "The civilization stirs in recognition.",
    (c) => Math.max(...Object.values(c.ranks)) >= 7),

  T('well_rounded', "The Well-Rounded",
    "No weakness the ruins can exploit.",
    (c) => Math.min(...Object.values(c.ranks)) >= 4),

  T('pathwalker', "The Pathwalker",
    "Every node is connected to something.",
    (c) => c.graphConceptsMastered >= 1),

  T('rememberer', "The Rememberer",
    "What was solved once need not be solved again.",
    (c) => c.dpConceptsMastered >= 1),

  T('surgical', "Surgical Mind",
    "Clean solutions. The ruins have noticed.",
    (c) => c.ranks.precision >= 5 && c.stats.wrongSubmits < 3),

  T('pairwrights_student', "The Pairwright's Student",
    "One truth, seven faces, fully held.",
    (c) => c.masteredConcepts.length >= 1),

  T('one_who_returns', "The One Who Returns",
    "Failure is data. You have proven you know this.",
    (c) => c.ranks.endurance >= 4),

  T('depth_before_speed', "Depth Before Speed",
    "The ruins respect this more than you know.",
    (c) => c.ranks.depth > c.ranks.swiftness + 2),

  T('second_mind', "The Second Mind",
    "Recognition before calculation.",
    (c) => c.ranks.patternSight >= 4),

  T('persistent', "The Persistent",
    "More wrong answers than right ones — and still here.",
    (c) => c.stats.wrongSubmits > c.stats.solves * 2 && c.stats.wrongSubmits > 0),

  T('silent_solver', "The Silent Solver",
    "Three seals. No guidance requested.",
    (c) => c.stats.solves >= 3 && c.stats.hintsUsed === 0),

  T('asked_the_ruins', "The One Who Asked the Ruins",
    "The ruins spoke more than they were silent.",
    (c) => c.stats.solves > 0 && c.stats.hintsUsed > c.stats.solves * 0.7),

  T('wanderer_returned', "The Wanderer Who Returned",
    "Fell once. Rose anyway.",
    (c) => c.stats.deaths >= 1 && c.stats.solves >= 1),
]

export const NO_TITLE = { key: 'unnamed', title: 'Unnamed Wanderer', earned: 'The ruins have not yet named you.' }

export function evaluateTitle(ctx) {
  for (const t of TITLES) {
    try { if (t.test(ctx)) return { key: t.key, title: t.title, earned: t.earned } } catch {}
  }
  return NO_TITLE
}
