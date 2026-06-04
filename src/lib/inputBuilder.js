// Generic, content-agnostic input expander. Concept meta.json declares LARGE perf
// inputs declaratively (so we never inline 100k numbers); the engine expands a few
// primitive generators. This keeps content decoupled from engine code.
//
//   { "type": "range", "n": 100000 }           → [0,1,...,99999]
//   { "type": "rangeFrom", "start": 5, "n": 3 } → [5,6,7]
//   { "type": "randomInts", "n": 1000, "min": 0, "max": 1e6, "seed": 1 }
//   { "type": "fill", "value": 0, "n": 4 }      → [0,0,0,0]
// Anything without a recognized "type" is returned as-is (literals pass through).

function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildArray(spec) {
  switch (spec.type) {
    case 'range':
      return Array.from({ length: spec.n }, (_, i) => i)
    case 'rangeFrom':
      return Array.from({ length: spec.n }, (_, i) => (spec.start ?? 0) + i)
    case 'fill':
      return Array.from({ length: spec.n }, () => spec.value)
    case 'randomInts': {
      const rng = mulberry32(spec.seed ?? 1)
      const min = spec.min ?? 0, max = spec.max ?? 1e6
      return Array.from({ length: spec.n }, () => Math.floor(min + rng() * (max - min)))
    }
    default:
      return spec
  }
}

export function expandInput(spec) {
  if (Array.isArray(spec)) return spec.map(expandInput)
  if (spec && typeof spec === 'object') {
    if (typeof spec.type === 'string') return buildArray(spec)
    const out = {}
    for (const k of Object.keys(spec)) out[k] = expandInput(spec[k])
    return out
  }
  return spec
}

// Map a test's input OBJECT to positional args in the order the function expects.
export function argsFromInput(problem, input) {
  const order = problem.functionArgs ?? Object.keys(input ?? {})
  return order.map(k => input[k])
}
