// Pure code-execution core. No DOM, no worker APIs — so it runs identically inside
// the Web Worker (browser) and inside a Node proof test. The Web Worker wraps this;
// the Judge0 path will later implement the same { compile, runCases } contract.

const now = () => (globalThis.performance?.now?.() ?? Date.now())
const eq  = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Compile user source and pull out the named function.
export function compile(code, functionName) {
  const factory = new Function(
    `${code}\n;return typeof ${functionName} === 'function' ? ${functionName} : null;`
  )
  return factory()
}

// Run correctness cases. cases: [{ args: [...], expected }]
export function runCases(fn, cases) {
  return cases.map(c => {
    try {
      const args = c.args.map(a => structuredClone(a))
      const t0 = now()
      const got = fn(...args)
      return { ok: eq(got, c.expected), got, expected: c.expected, timeMs: now() - t0 }
    } catch (e) {
      return { ok: false, got: undefined, expected: c.expected, error: e.message }
    }
  })
}

// Run a single large perf case, returning measured wall-clock time.
export function runPerf(fn, perfCase) {
  const args = perfCase.args.map(a => structuredClone(a))
  const t0 = now()
  let got, error
  try { got = fn(...args) } catch (e) { error = e.message }
  const timeMs = now() - t0
  return { timeMs, ok: error ? false : eq(got, perfCase.expected), got, error }
}

// One-shot: compile + correctness + perf. (Timeout/termination is enforced by the
// CALLER — a synchronous infinite loop can only be killed from outside this thread.)
export function executeAll({ code, functionName, cases = [], perfCase = null }) {
  let fn
  try {
    fn = compile(code, functionName)
  } catch (e) {
    return { compileError: e.message }
  }
  if (typeof fn !== 'function') {
    return { compileError: `No function named "${functionName}" was found.` }
  }

  const results = runCases(fn, cases)
  const correctness = { passed: results.length > 0 && results.every(r => r.ok), results }

  let perf = null
  if (perfCase) perf = runPerf(fn, perfCase)

  return { correctness, perf }
}
