// Sandboxed execution thread. Runs user code off the main thread so the UI never
// freezes; a synchronous infinite loop here is caught by the main thread terminating
// this worker (see runner.js). Posts correctness BEFORE the slow perf run so results
// survive even if perf is later killed.
import { compile, runCases, runPerf } from './execCore.js'

self.onmessage = (e) => {
  const { code, functionName, cases = [], perfCase = null } = e.data

  let fn
  try {
    fn = compile(code, functionName)
  } catch (err) {
    self.postMessage({ type: 'compileError', message: err.message })
    return
  }
  if (typeof fn !== 'function') {
    self.postMessage({ type: 'compileError', message: `No function named "${functionName}" was found.` })
    return
  }

  const results = runCases(fn, cases)
  self.postMessage({
    type: 'correctness',
    passed: results.length > 0 && results.every(r => r.ok),
    results,
  })

  if (perfCase) {
    const perf = runPerf(fn, perfCase)
    self.postMessage({ type: 'perf', ...perf })
  }

  self.postMessage({ type: 'done' })
}
