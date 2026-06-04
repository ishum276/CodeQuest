// Client-side orchestrator for the sandboxed runner. Spawns the Web Worker, enforces
// a hard timeout (terminating the worker for infinite loops / pathological slowness),
// and returns one honest verdict. Judge0 will later implement this same runSolution
// contract for multi-language support.
import { expandInput, argsFromInput } from './inputBuilder.js'

const PERF_KILL_FACTOR = 4
const PERF_KILL_FLOOR  = 4000

export function casesFromProblem(problem) {
  return (problem.tests ?? []).map(t => ({
    args: argsFromInput(problem, t.input),
    expected: t.output,
  }))
}

export function perfCaseFromProblem(problem) {
  const pt = problem.perfTest
  if (!pt?.build) return null
  const input = expandInput(pt.build)
  return { args: argsFromInput(problem, input), expected: pt.output, budgetMs: pt.timeoutMs ?? 1000 }
}

export function starterCode(meta) {
  return meta?.problem?.starterCode
    ?? `function ${meta?.problem?.functionName ?? 'solve'}() {\n  // your code\n}\n`
}

// Runs correctness always; perf only when includePerf and a perfTest exists.
export function runSolution({ code, problem, includePerf = true }) {
  return new Promise((resolve) => {
    const cases    = casesFromProblem(problem)
    const perfCase = includePerf ? perfCaseFromProblem(problem) : null
    const budget   = perfCase?.budgetMs ?? problem?.perfTest?.timeoutMs ?? 1000

    const out = { compileError: null, correctness: null, perf: null }

    let worker
    try {
      worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' })
    } catch (e) {
      resolve({ ...out, compileError: 'Runner failed to start: ' + e.message, verdict: 'error' })
      return
    }

    const killMs = perfCase ? Math.max(budget * PERF_KILL_FACTOR, PERF_KILL_FLOOR) : 3000
    let settled = false

    const finish = () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { worker.terminate() } catch {}
      resolve(decide(out, perfCase, budget))
    }

    const timer = setTimeout(() => {
      // worker is stuck (infinite loop) or perf is pathologically slow
      if (!out.correctness) out.correctness = { passed: false, results: [], timedOut: true }
      out.perf = { ran: true, ok: false, timedOut: true, timeMs: killMs }
      finish()
    }, killMs)

    worker.onmessage = (e) => {
      const m = e.data
      if (m.type === 'compileError') { out.compileError = m.message; finish() }
      else if (m.type === 'correctness') out.correctness = { passed: m.passed, results: m.results }
      else if (m.type === 'perf') out.perf = { ran: true, ok: m.ok, timeMs: m.timeMs, error: m.error, timedOut: false }
      else if (m.type === 'done') finish()
    }
    worker.onerror = (e) => { out.compileError = out.compileError ?? e.message; finish() }

    worker.postMessage({
      code,
      functionName: problem.functionName,
      cases,
      perfCase: perfCase ? { args: perfCase.args, expected: perfCase.expected } : null,
    })
  })
}

function decide(out, perfCase, budget) {
  if (out.compileError) return { ...out, verdict: 'error' }
  if (!out.correctness?.passed) {
    return { ...out, verdict: out.correctness?.timedOut ? 'error' : 'wrong' }
  }
  if (perfCase && out.perf) {
    const tooSlow = out.perf.timedOut || !out.perf.ok || out.perf.timeMs > budget
    if (tooSlow) return { ...out, verdict: 'slow', budget }
  }
  return { ...out, verdict: 'pass', budget }
}
