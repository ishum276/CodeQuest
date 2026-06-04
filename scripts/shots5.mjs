import puppeteer from 'puppeteer-core'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.env.SHOT_URL ?? 'http://localhost:3100'
const OPTIMAL = `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
const st = (fn, ...a) => page.evaluate(fn, ...a)
const wait = (fn, t = 10000) => page.waitForFunction(fn, { timeout: t })
const pause = (ms) => new Promise(r => setTimeout(r, ms))
const shot = (n) => page.screenshot({ path: `/tmp/p5-${n}.png` }).then(() => console.log('shot', n))

await page.goto(URL, { waitUntil: 'networkidle2', timeout: 20000 })
await wait(() => document.body.innerText.toLowerCase().includes('beginner'))
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('beginner'))?.click() })
await page.waitForSelector('canvas', { timeout: 8000 })
await st(() => { const s = window.__galaxy.getState(); s.selectPlanet(s.mapData.planets.find(p => p.id === 'dsa')) })
await pause(200); await st(() => window.__galaxy.getState().confirmDescent())
await wait(() => window.__galaxy.getState().view === 'planet')
await st(() => window.__galaxy.getState().completeNarration())
await pause(500)

// die once (wrong), then return
await st(() => { const s = window.__galaxy.getState(); s.enterTomb(s.mapData.planets.find(p => p.id === 'dsa').monsters.find(x => x.key === 'dsa.two-sum')) })
await wait(() => window.__galaxy.getState().fightStatus === 'active')
await st(() => window.__galaxy.getState().beginFight())
await page.waitForSelector('textarea')
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('submit to the lock'))?.click() })
await wait(() => window.__galaxy.getState().view === 'planet')

// solve it (death-then-pass → notification)
await st(() => { const s = window.__galaxy.getState(); s.enterTomb(s.mapData.planets.find(p => p.id === 'dsa').monsters.find(x => x.key === 'dsa.two-sum')) })
await wait(() => window.__galaxy.getState().fightStatus === 'active')
await st(() => window.__galaxy.getState().beginFight())
await page.waitForSelector('textarea')
await st((c) => { const ta = document.querySelector('textarea'); const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; set.call(ta, c); ta.dispatchEvent(new Event('input', { bubbles: true })) }, OPTIMAL)
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('submit to the lock'))?.click() })
await wait(() => document.body.innerText.toLowerCase().includes('collect loot card'))
await pause(700)
await shot('notification')   // loot + system notification stacked

await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('collect loot card'))?.click() })
await wait(() => window.__galaxy.getState().view === 'planet')

// status screen
await st(() => window.__galaxy.getState().openStatus())
await wait(() => document.body.innerText.toLowerCase().includes('wanderer status'))
await pause(1400)  // let spider graph animate
await shot('status')

// journey log
await st(() => window.__galaxy.getState().openJourney())
await wait(() => document.body.toLowerCase ? false : document.body.innerText.toLowerCase().includes('the record'))
await pause(500)
await shot('journey')

await browser.close(); console.log('done')
