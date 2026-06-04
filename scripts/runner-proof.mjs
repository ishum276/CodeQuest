// Proof for Part 3, build step 1: the runner must PASS an optimal Two Sum (correct
// + fast) and flag a brute-force O(n²) as correct-but-too-slow on the perf input.
import { readFile } from 'fs/promises'
import { executeAll } from '../src/lib/execCore.js'
import { expandInput, argsFromInput } from '../src/lib/inputBuilder.js'

const meta = JSON.parse(await readFile(new URL('../content/dsa/two-sum/meta.json', import.meta.url)))
const P = meta.problem

const cases = P.tests.map(t => ({ args: argsFromInput(P, t.input), expected: t.output }))

function perfCaseAt(n) {
  const input = expandInput({ nums: { type: 'range', n }, target: 2 * n - 3 })
  return { args: argsFromInput(P, input), expected: [n - 2, n - 1] }
}

const OPTIMAL = `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`

const BRUTE = `
function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] === target) return [i, j];
}`

const WRONG = `
function twoSum(nums, target) {
  return [0, 1]; // always guesses the first pair
}`

const budget = P.perfTest.timeoutMs
let fail = 0
const check = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) fail++ }

console.log('\n— correctness —')
const opt = executeAll({ code: OPTIMAL, functionName: P.functionName, cases })
check(opt.correctness.passed, `optimal passes all ${cases.length} correctness tests`)
const bru = executeAll({ code: BRUTE, functionName: P.functionName, cases })
check(bru.correctness.passed, 'brute-force passes all correctness tests (it IS correct)')
const wr = executeAll({ code: WRONG, functionName: P.functionName, cases })
check(!wr.correctness.passed, 'wrong answer fails correctness')

console.log('\n— compile error —')
const ce = executeAll({ code: 'function nope(){}', functionName: P.functionName, cases })
check(!!ce.compileError, `missing function reported as compile error: "${ce.compileError}"`)

console.log('\n— performance (budget ' + budget + 'ms) —')
const optPerf = executeAll({ code: OPTIMAL, functionName: P.functionName, cases: [], perfCase: perfCaseAt(100000) })
console.log(`  optimal perf: ${optPerf.perf.timeMs.toFixed(1)}ms (n=100000), correct=${optPerf.perf.ok}`)
check(optPerf.perf.ok && optPerf.perf.timeMs <= budget, 'optimal is correct AND under budget → Efficient ✓')

const bruPerf = executeAll({ code: BRUTE, functionName: P.functionName, cases: [], perfCase: perfCaseAt(50000) })
console.log(`  brute   perf: ${bruPerf.perf.timeMs.toFixed(1)}ms (n=50000), correct=${bruPerf.perf.ok}`)
check(bruPerf.perf.ok && bruPerf.perf.timeMs > budget, 'brute is correct BUT over budget → Too slow ✗ (soft fail)')

console.log(fail === 0 ? '\nPROOF PASSED ✓\n' : `\nPROOF FAILED (${fail}) ✗\n`)
process.exit(fail === 0 ? 0 : 1)
