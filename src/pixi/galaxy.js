import {
  Application, Container, Graphics, Sprite, Text, Assets, Texture,
} from 'pixi.js'

// World is a fixed virtual space; planet positions (0..1) map into it.
const WORLD_W = 2600
const WORLD_H = 1700
const toWorld = (pos) => ({
  x: (pos.x - 0.5) * WORLD_W,
  y: (pos.y - 0.5) * WORLD_H,
})

const SCALE_MIN = 0.55
const SCALE_MAX = 2.2

const STAR_LAYERS = [
  { count: 90, factor: 0.20, size: [0.6, 1.4], alpha: [0.25, 0.6] }, // far
  { count: 70, factor: 0.50, size: [0.8, 1.8], alpha: [0.35, 0.7] }, // mid
  { count: 45, factor: 0.85, size: [1.0, 2.4], alpha: [0.45, 0.9] }, // near
]

const rand = (a, b) => a + Math.random() * (b - a)
const lerp = (a, b, t) => a + (b - a) * t
const hex  = (s) => parseInt((s ?? '#ffffff').replace('#', ''), 16)

export async function createGalaxy(parent, opts) {
  const {
    mapData,
    reducedMotion = false,
    onSelectPlanet = () => {},
    onHoverPlanet  = () => {},
  } = opts

  const app = new Application()
  await app.init({
    background:   0x050a1a,
    antialias:    true,
    resizeTo:     parent,
    resolution:   Math.min(window.devicePixelRatio || 1, 2),
    autoDensity:  true,
  })
  parent.appendChild(app.canvas)
  app.canvas.style.display = 'block'

  // ── Shared circle texture (for stars / particles) ──────────────────────────
  const dot = new Graphics().circle(0, 0, 8).fill(0xffffff)
  const dotTex = app.renderer.generateTexture(dot)
  dot.destroy()

  // ── Layers ─────────────────────────────────────────────────────────────────
  const sky   = new Container()   // parallax starfield
  const world = new Container()   // planets + ship (full camera transform)
  app.stage.addChild(sky, world)

  // Nebula wash behind everything
  const nebula = new Graphics()
  nebula.circle(0, 0, 520).fill({ color: 0x4f46e5, alpha: 0.10 })
  nebula.circle(260, 120, 360).fill({ color: 0x7c3aed, alpha: 0.07 })
  world.addChildAt(nebula, 0)

  // ── Starfield ────────────────────────────────────────────────────────────
  const starLayers = STAR_LAYERS.map(cfg => {
    const c = new Container()
    sky.addChild(c)
    const stars = []
    for (let i = 0; i < cfg.count; i++) {
      const s = new Sprite(dotTex)
      s.anchor.set(0.5)
      const r = rand(cfg.size[0], cfg.size[1])
      s.scale.set(r / 8)
      s.x = rand(-WORLD_W * 0.9, WORLD_W * 0.9)
      s.y = rand(-WORLD_H * 0.9, WORLD_H * 0.9)
      s.alpha = rand(cfg.alpha[0], cfg.alpha[1])
      s.tint  = 0xcdd6ff
      c.addChild(s)
      stars.push({ s, base: s.alpha, phase: Math.random() * Math.PI * 2, speed: rand(0.5, 1.6) })
    }
    return { container: c, factor: cfg.factor, stars }
  })

  // ── Ambient dust motes (galaxy-wide) ───────────────────────────────────────
  const motes = []
  if (!reducedMotion) {
    for (let i = 0; i < 26; i++) {
      const m = new Sprite(dotTex)
      m.anchor.set(0.5)
      m.scale.set(rand(0.15, 0.4))
      m.x = rand(-WORLD_W / 2, WORLD_W / 2)
      m.y = rand(-WORLD_H / 2, WORLD_H / 2)
      m.alpha = rand(0.05, 0.2)
      m.tint = 0x93c5fd
      world.addChild(m)
      motes.push({ m, vx: rand(-0.15, 0.15), vy: rand(-0.1, 0.1) })
    }
  }

  // ── Planet nodes ───────────────────────────────────────────────────────────
  const planetNodes = []
  for (const planet of mapData.planets) {
    const wp = toWorld(planet.position)
    const node = new Container()
    node.x = wp.x
    node.y = wp.y

    const accent = hex(planet.accent)
    const locked = !!planet.locked
    const radius = 78

    // outer glow
    const glow = new Graphics()
    glow.circle(0, 0, radius * 1.9).fill({ color: accent, alpha: locked ? 0.05 : 0.14 })
    glow.circle(0, 0, radius * 1.35).fill({ color: accent, alpha: locked ? 0.06 : 0.16 })
    node.addChild(glow)

    // body — procedural orb (keyed art swaps in via tryLoadTexture below)
    const body = new Graphics()
    body.circle(0, 0, radius).fill({ color: locked ? 0x1e293b : accent, alpha: locked ? 0.85 : 0.92 })
    body.circle(-radius * 0.28, -radius * 0.3, radius * 0.55).fill({ color: 0xffffff, alpha: locked ? 0.04 : 0.12 })
    body.circle(0, 0, radius).stroke({ color: locked ? 0x334155 : 0xffffff, width: 2, alpha: locked ? 0.4 : 0.25 })
    node.addChild(body)

    // locked indicator
    if (locked) {
      const lock = new Text({
        text: '✷',
        style: { fill: 0x64748b, fontSize: 30, fontFamily: 'system-ui' },
      })
      lock.anchor.set(0.5)
      node.addChild(lock)
    }

    // label
    const label = new Text({
      text: planet.label,
      style: {
        fill: locked ? 0x64748b : 0xffffff,
        fontSize: 22,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: '700',
        letterSpacing: 1,
      },
    })
    label.anchor.set(0.5, 0)
    label.y = radius + 18
    node.addChild(label)

    if (locked) {
      const sub = new Text({
        text: 'LOCKED',
        style: { fill: 0x475569, fontSize: 11, fontFamily: 'Inter, system-ui', letterSpacing: 3 },
      })
      sub.anchor.set(0.5, 0)
      sub.y = radius + 44
      node.addChild(sub)
    }

    node.eventMode = 'static'
    node.cursor = locked ? 'not-allowed' : 'pointer'
    node.hitArea = { contains: (x, y) => (x * x + y * y) <= (radius * 1.2) ** 2 }

    const rec = { node, glow, body, planet, locked, accent, baseScale: 1, hover: false, bobPhase: Math.random() * Math.PI * 2 }

    node.on('pointerover', () => { rec.hover = true; onHoverPlanet(planet) })
    node.on('pointerout',  () => { rec.hover = false; onHoverPlanet(null) })
    node.on('pointertap',  () => onSelectPlanet(planet))

    world.addChild(node)
    planetNodes.push(rec)

    // attempt keyed texture (no-ops gracefully if asset absent)
    tryLoadTexture(planet).then(tex => {
      if (!tex) return
      const spr = new Sprite(tex)
      spr.anchor.set(0.5)
      spr.width = spr.height = radius * 2
      node.addChildAt(spr, node.getChildIndex(body))
      body.visible = false
    })
  }

  async function tryLoadTexture(planet) {
    // soul asset path convention: /planets/<id>/galaxy-node.png
    const url = `/planets/${planet.id}/galaxy-node.png`
    try {
      const tex = await Assets.load(url)
      return tex
    } catch {
      return null
    }
  }

  // ── Ship ─────────────────────────────────────────────────────────────────
  const ship = new Container()
  const shipGlow = new Graphics().circle(0, 0, 26).fill({ color: 0x93c5fd, alpha: 0.18 })
  const hull = new Graphics()
  hull.moveTo(0, -18).lineTo(12, 14).lineTo(0, 7).lineTo(-12, 14).closePath()
    .fill({ color: 0xe2e8f0 }).stroke({ color: 0x93c5fd, width: 1.5, alpha: 0.8 })
  const thruster = new Sprite(dotTex)
  thruster.anchor.set(0.5)
  thruster.scale.set(0.7)
  thruster.tint = 0x60a5fa
  thruster.y = 16
  ship.addChild(shipGlow, thruster, hull)
  ship.x = 0
  ship.y = WORLD_H * 0.28
  world.addChild(ship)

  // ── Camera ─────────────────────────────────────────────────────────────────
  const cam = { x: 0, y: 0, scale: 1, tx: 0, ty: 0, tscale: 1 }
  const pointer = { x: 0, y: 0, inside: false }
  const shipTarget = { x: ship.x, y: ship.y }

  function applyCamera() {
    const cx = app.screen.width / 2
    const cy = app.screen.height / 2
    world.scale.set(cam.scale)
    world.x = cx - cam.x * cam.scale
    world.y = cy - cam.y * cam.scale
    for (const L of starLayers) {
      L.container.x = cx - cam.x * cam.scale * L.factor
      L.container.y = cy - cam.y * cam.scale * L.factor
      L.container.scale.set(lerp(0.7, 1, L.factor) * cam.scale)
    }
  }

  // ── Interaction: drag pan + wheel zoom ─────────────────────────────────────
  app.stage.eventMode = 'static'
  app.stage.hitArea = { contains: () => true }

  let dragging = false
  let last = { x: 0, y: 0 }

  app.stage.on('pointerdown', (e) => {
    dragging = true
    last = { x: e.global.x, y: e.global.y }
  })
  app.stage.on('pointerup',     () => { dragging = false })
  app.stage.on('pointerupoutside', () => { dragging = false })
  app.stage.on('pointermove', (e) => {
    pointer.x = e.global.x
    pointer.y = e.global.y
    pointer.inside = true
    if (dragging) {
      const dx = e.global.x - last.x
      const dy = e.global.y - last.y
      cam.tx -= dx / cam.scale
      cam.ty -= dy / cam.scale
      clampCamera()
      last = { x: e.global.x, y: e.global.y }
    }
  })

  const onWheel = (ev) => {
    ev.preventDefault()
    const factor = ev.deltaY > 0 ? 0.9 : 1.1
    cam.tscale = Math.min(SCALE_MAX, Math.max(SCALE_MIN, cam.tscale * factor))
    clampCamera()
  }
  app.canvas.addEventListener('wheel', onWheel, { passive: false })

  function clampCamera() {
    const lim = 1.0
    cam.tx = Math.max(-WORLD_W * lim, Math.min(WORLD_W * lim, cam.tx))
    cam.ty = Math.max(-WORLD_H * lim, Math.min(WORLD_H * lim, cam.ty))
  }

  // ── Public camera controls ─────────────────────────────────────────────────
  function focusPlanet(planet) {
    const wp = toWorld(planet.position)
    cam.tx = wp.x
    cam.ty = wp.y
    cam.tscale = 1.55
    shipTarget.x = wp.x - 150
    shipTarget.y = wp.y - 120
  }
  function resetCamera() {
    cam.tx = 0; cam.ty = 0; cam.tscale = 1
    shipTarget.x = 0; shipTarget.y = WORLD_H * 0.28
  }

  // ── Ticker ───────────────────────────────────────────────────────────────
  let t = 0
  app.ticker.add((ticker) => {
    const dt = ticker.deltaTime
    t += dt

    // camera ease
    const camEase = reducedMotion ? 0.5 : 0.08
    cam.x = lerp(cam.x, cam.tx, camEase)
    cam.y = lerp(cam.y, cam.ty, camEase)
    cam.scale = lerp(cam.scale, cam.tscale, camEase)
    applyCamera()

    // ship: ease to target, lean toward cursor, idle bob
    const shipEase = reducedMotion ? 0.5 : 0.05
    let tx = shipTarget.x, ty = shipTarget.y
    if (!reducedMotion && pointer.inside) {
      // subtle cursor responsiveness: nudge toward where the cursor is in world space
      const cwx = (pointer.x - world.x) / cam.scale
      const cwy = (pointer.y - world.y) / cam.scale
      tx += (cwx - tx) * 0.06
      ty += (cwy - ty) * 0.06
    }
    if (!reducedMotion) ty += Math.sin(t * 0.04) * 6
    ship.x = lerp(ship.x, tx, shipEase)
    ship.y = lerp(ship.y, ty, shipEase)
    if (!reducedMotion) {
      ship.rotation = lerp(ship.rotation, (tx - ship.x) * 0.01, 0.1)
      thruster.alpha = 0.5 + Math.sin(t * 0.3) * 0.3
      thruster.scale.set(0.7 + Math.sin(t * 0.3) * 0.15)
      shipGlow.alpha = 0.14 + Math.sin(t * 0.08) * 0.06
    }

    if (reducedMotion) return

    // star twinkle
    for (const L of starLayers) {
      for (const st of L.stars) {
        st.s.alpha = st.base + Math.sin(t * 0.05 * st.speed + st.phase) * 0.18
      }
    }
    // dust drift
    for (const d of motes) {
      d.m.x += d.vx * dt
      d.m.y += d.vy * dt
      if (d.m.x >  WORLD_W / 2) d.m.x = -WORLD_W / 2
      if (d.m.x < -WORLD_W / 2) d.m.x =  WORLD_W / 2
      if (d.m.y >  WORLD_H / 2) d.m.y = -WORLD_H / 2
      if (d.m.y < -WORLD_H / 2) d.m.y =  WORLD_H / 2
    }
    // planet ambient: bob + glow pulse + hover scale
    for (const p of planetNodes) {
      const bob = Math.sin(t * 0.03 + p.bobPhase) * (p.locked ? 2 : 5)
      const hoverScale = p.hover && !p.locked ? 1.12 : 1
      p.node.scale.set(lerp(p.node.scale.x, hoverScale, 0.15))
      p.node.y = toWorld(p.planet.position).y + bob
      const pulse = p.locked ? 0.05 : (0.12 + Math.sin(t * 0.04 + p.bobPhase) * 0.05)
      p.glow.alpha = lerp(p.glow.alpha, p.hover && !p.locked ? 0.3 : pulse, 0.1)
    }
  })

  applyCamera()

  return {
    app,
    focusPlanet,
    resetCamera,
    destroy() {
      app.canvas.removeEventListener('wheel', onWheel)
      app.destroy(true, { children: true, texture: false })
    },
  }
}
