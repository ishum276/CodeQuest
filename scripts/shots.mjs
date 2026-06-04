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

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
const st = (fn, ...a) => page.evaluate(fn, ...a)
const wait = (fn, t = 8000) => page.waitForFunction(fn, { timeout: t })
const pause = (ms) => new Promise(r => setTimeout(r, ms))
const shot = (name) => page.screenshot({ path: `/tmp/p4-${name}.png` }).then(() => console.log('shot', name))

await page.goto(URL, { waitUntil: 'networkidle2', timeout: 20000 })
await wait(() => document.body.innerText.toLowerCase().includes('beginner'))
await shot('tier')
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('beginner'))?.click() })
await page.waitForSelector('canvas', { timeout: 8000 })
await st(() => { const s = window.__galaxy.getState(); s.selectPlanet(s.mapData.planets.find(p => p.id === 'dsa')) })
await pause(200)
await st(() => window.__galaxy.getState().confirmDescent())
await wait(() => window.__galaxy.getState().view === 'planet')
await st(() => window.__galaxy.getState().completeNarration())
await page.waitForSelector('canvas', { timeout: 8000 })
await pause(1600)
await shot('explore')

// tomb story
await st(() => { const s = window.__galaxy.getState(); s.enterTomb(s.mapData.planets.find(p => p.id === 'dsa').monsters.find(x => x.key === 'dsa.two-sum')) })
await wait(() => window.__galaxy.getState().fightStatus === 'active')
await pause(1400)
await shot('tomb')

// fight + reveal a hint
await st(() => window.__galaxy.getState().beginFight())
await page.waitForSelector('textarea', { timeout: 8000 })
await pause(800)
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes("i'm stuck"))?.click() })
await pause(1500)
await shot('fight-hint')

// solve → loot
await st((c) => {
  const ta = document.querySelector('textarea')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  setter.call(ta, c); ta.dispatchEvent(new Event('input', { bubbles: true }))
}, OPTIMAL)
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('submit to the lock'))?.click() })
await wait(() => document.body.innerText.toLowerCase().includes('collect loot card'), 12000)
await pause(600)
await shot('loot')

// collection
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('collect loot card'))?.click() })
await wait(() => window.__galaxy.getState().view === 'planet')
await st(() => window.__galaxy.getState().openCollection())
await wait(() => document.body.innerText.toLowerCase().includes('reliquary'))
await pause(500)
await shot('collection')

await browser.close()
console.log('done')
