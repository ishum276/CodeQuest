import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.env.SMOKE_URL ?? 'http://localhost:3100'

const errors = []
const logs = []

const OPTIMAL = `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
})

const st  = (fn, ...a) => page.evaluate(fn, ...a)
const wait = (fn, timeout = 8000) => page.waitForFunction(fn, { timeout })

let page
try {
  page = await browser.newPage()
  await page.setViewport({ width: 1400, height: 900 })
  page.on('console', m => { logs.push(`${m.type()}: ${m.text()}`); if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push(`PAGEERROR: ${e.message}`))
  page.on('requestfailed', r => { const u = r.url(); if (!u.includes('/planets/')) errors.push(`REQFAIL: ${u} ${r.failure()?.errorText}`) })

  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 20000 })

  // tier-select → Beginner
  await wait(() => document.body.innerText.toLowerCase().includes('beginner'))
  await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('beginner'))?.click() })

  // galaxy → Pixi canvas
  await page.waitForSelector('canvas', { timeout: 8000 })
  await new Promise(r => setTimeout(r, 800))
  const galaxyCanvas = await st(() => { const c = document.querySelector('canvas'); return !!c && c.width > 0 })

  // descend to DSA
  await st(() => { const s = window.__galaxy.getState(); s.selectPlanet(s.mapData.planets.find(p => p.id === 'dsa')) })
  await new Promise(r => setTimeout(r, 200))
  await st(() => window.__galaxy.getState().confirmDescent())
  await wait(() => window.__galaxy.getState().view === 'planet')

  // skip landing narration → explore scene mounts
  await st(() => window.__galaxy.getState().completeNarration())
  await page.waitForSelector('canvas', { timeout: 8000 })
  await new Promise(r => setTimeout(r, 600))
  const exploreCanvas = await st(() => { const c = document.querySelector('canvas'); return !!c && c.width > 0 })

  // helper: enter the two-sum tomb and begin the fight
  const enterTwoSumFight = async () => {
    await st(() => {
      const s = window.__galaxy.getState()
      const m = s.mapData.planets.find(p => p.id === 'dsa').monsters.find(x => x.key === 'dsa.two-sum')
      s.enterTomb(m)
    })
    await wait(() => window.__galaxy.getState().fightStatus === 'active')
    await st(() => window.__galaxy.getState().beginFight())
    await page.waitForSelector('textarea', { timeout: 8000 })
  }
  const setCode = (codeStr) => st((c) => {
    const ta = document.querySelector('textarea')
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
    setter.call(ta, c); ta.dispatchEvent(new Event('input', { bubbles: true }))
  }, codeStr)
  const clickSubmit = () => st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('submit to the lock'))?.click() })

  // ── 1) WRONG submit (empty starter) → death → respawn to explore ──────────
  await enterTwoSumFight()
  await clickSubmit()
  await wait(() => window.__galaxy.getState().view === 'planet', 10000) // die() returns to explore
  const deaths = await st(() => window.__galaxy.getState().deaths)

  // ── 2) Correct + efficient submit → pass → loot → collect ─────────────────
  await enterTwoSumFight()
  await setCode(OPTIMAL)
  await clickSubmit()
  // pass → phase 'passing' → 'loot' shows the Collect button
  await wait(() => document.body.innerText.toLowerCase().includes('collect loot card'), 12000)
  await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('collect loot card'))?.click() })
  await wait(() => window.__galaxy.getState().view === 'planet', 8000)

  const final = await st(() => {
    const s = window.__galaxy.getState()
    return { xp: s.progress.xp, defeated: s.progress.defeated['dsa.two-sum'] ?? [], deaths: s.deaths }
  })

  // ── 3) Correct-but-brute submit → "Too slow" soft fail (no death) ─────────
  const BRUTE = `function twoSum(nums, target) {
    for (let i = 0; i < nums.length; i++)
      for (let j = i + 1; j < nums.length; j++)
        if (nums[i] + nums[j] === target) return [i, j];
  }`
  await enterTwoSumFight()
  await setCode(BRUTE)
  await clickSubmit()
  await wait(() => document.body.innerText.includes('Too slow'), 12000)
  const softFailStaysInFight = await st(() => window.__galaxy.getState().view === 'fight')

  console.log(JSON.stringify({ galaxyCanvas, exploreCanvas, deaths, final, softFailStaysInFight, errors, logCount: logs.length }, null, 2))
} catch (err) {
  console.error('\n--- SMOKE THREW ---\n' + err.message)
  try {
    console.error('store view:', await page?.evaluate(() => window.__galaxy?.getState?.().view))
    console.error('fightStatus:', await page?.evaluate(() => window.__galaxy?.getState?.().fightStatus))
    console.error('body:', JSON.stringify(await page?.evaluate(() => document.body.innerText.slice(0, 500))))
  } catch {}
  console.error('logs:\n' + logs.slice(-20).join('\n'))
  console.error('errors:\n' + errors.join('\n'))
  await browser.close(); process.exit(1)
} finally {
  await browser.close().catch(() => {})
}

if (errors.length) { console.error(`\nSMOKE FAILED: ${errors.length} error(s)`); process.exit(1) }
console.log('\nSMOKE PASSED — explore→tomb→fight loop, death+respawn, solve→pass→loot, no console errors')
