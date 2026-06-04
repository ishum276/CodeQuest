import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.env.SHOT_URL ?? 'http://localhost:3100'
const OUT = process.env.SHOT_OUT ?? '/tmp/fight.png'

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
const st = (fn, ...a) => page.evaluate(fn, ...a)
const wait = (fn, t = 8000) => page.waitForFunction(fn, { timeout: t })

await page.goto(URL, { waitUntil: 'networkidle2', timeout: 20000 })
await wait(() => document.body.innerText.toLowerCase().includes('beginner'))
await st(() => { [...document.querySelectorAll('button')].find(b => b.innerText.toLowerCase().includes('beginner'))?.click() })
await page.waitForSelector('canvas', { timeout: 8000 })
await st(() => { const s = window.__galaxy.getState(); s.selectPlanet(s.mapData.planets.find(p => p.id === 'dsa')) })
await new Promise(r => setTimeout(r, 200))
await st(() => window.__galaxy.getState().confirmDescent())
await wait(() => window.__galaxy.getState().view === 'planet')
await st(() => window.__galaxy.getState().completeNarration())
await new Promise(r => setTimeout(r, 400))
await st(() => { const s = window.__galaxy.getState(); s.enterTomb(s.mapData.planets.find(p => p.id === 'dsa').monsters.find(x => x.key === 'dsa.two-sum')) })
await wait(() => window.__galaxy.getState().fightStatus === 'active')
await st(() => window.__galaxy.getState().beginFight())
await page.waitForSelector('textarea', { timeout: 8000 })
// reveal a hint so the screenshot shows the hint experience too
await st(() => window.__galaxy.getState().tier)
await new Promise(r => setTimeout(r, 1200)) // let torch/vines animate a beat
await page.screenshot({ path: OUT })
console.log('saved', OUT)
await browser.close()
