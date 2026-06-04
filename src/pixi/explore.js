import { Application, Container, Graphics, Text } from 'pixi.js'
import { isUnlocked } from '../lib/progression.js'
import { drawGlyph, glyphIndexForKey } from './glyphDraw.js'

const lerp = (a, b, t) => a + (b - a) * t
const hex  = (s) => parseInt((s ?? '#6ee7b7').replace('#', ''), 16)
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const ENTER_RADIUS    = 90
const NAME_FADE_DIST  = 220   // tombName becomes visible within this distance
const sound = (name) => console.log(`SOUND: ${name}`)

// Returns the set of keys that are the "next" tomb for any solved concept
// (the tomb named in a solved tomb's nextTombHint).
function nextTombKeys(tombLayout, defeated) {
  const keys = new Set()
  for (const { node } of tombLayout) {
    const sins = defeated?.[node.key] ?? []
    if (sins.length > 0 && node.nextTombHint) {
      // Find the name mentioned and match it to another node's tombName
      for (const { node: other } of tombLayout) {
        if (other.key !== node.key && node.nextTombHint.includes(other.tombName ?? '')) {
          keys.add(other.key)
        }
      }
    }
  }
  return keys
}

export async function createExplore(parent, opts) {
  const {
    tombLayout = [], planet, progress, tier,
    reducedMotion = false,
    spawn = { nx: 0.12, ny: 0.6 },
    onEnterTomb = () => {},
    onApproach  = () => {},
  } = opts

  const accent = hex(planet?.accent)
  const app = new Application()
  await app.init({ backgroundAlpha: 0, antialias: true, resizeTo: parent,
                   resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true })
  parent.appendChild(app.canvas)
  app.canvas.style.display = 'block'
  app.canvas.style.cursor = 'crosshair'

  const dot = new Graphics().circle(0, 0, 8).fill(0xffffff)
  const dotTex = app.renderer.generateTexture(dot); dot.destroy()

  const W = () => app.screen.width
  const H = () => app.screen.height
  const toScene = (nx, ny) => ({ x: 80 + nx * (W() - 160), y: 140 + ny * (H() - 280) })

  const scene = new Container()
  app.stage.addChild(scene)

  const defeated = progress?.defeated ?? {}
  const namedNext = nextTombKeys(tombLayout, defeated)

  // ── Tombs ──────────────────────────────────────────────────────────────────
  const tombs = []

  for (const { node, pos } of tombLayout) {
    const unlocked = isUnlocked(node, tier, defeated)
    const sins     = defeated[node.key] ?? []
    const solved   = sins.length > 0
    const mastered = sins.length >= 7
    const isNext   = namedNext.has(node.key)
    const p        = toScene(pos?.x ?? 0.5, pos?.y ?? 0.5)
    const color    = mastered ? 0x6ee7b7 : unlocked ? accent : 0x4a3a2a

    const c = new Container(); c.x = p.x; c.y = p.y; c.scale.set(0.85)

    // ambient glow (isNext gets an extra pulse layer added in ticker)
    const glow = new Graphics()
    for (let r = 5; r >= 1; r--) glow.circle(0, 6, 30 + r * 14).fill({ color, alpha: unlocked ? 0.04 : 0.015 })
    c.addChild(glow)

    // named-next pulse ring (separate object so we can animate alpha independently)
    let nextPulse = null
    if (isNext && !reducedMotion) {
      nextPulse = new Graphics()
      nextPulse.circle(0, 6, 86).stroke({ color: 0xf5a623, width: 1.5, alpha: 0.6 })
      nextPulse.circle(0, 6, 100).stroke({ color: 0xf5a623, width: 0.8, alpha: 0.3 })
      nextPulse.alpha = 0
      c.addChild(nextPulse)
    }

    // stone archway
    const arch = new Graphics()
    arch.roundRect(-52, -60, 18, 130, 3).roundRect(34, -60, 18, 130, 3).fill({ color: 0x171009 })
    arch.rect(-52, 60, 104, 14).fill({ color: 0x171009 })
    arch.circle(0, -56, 52).fill({ color: 0x171009 })
    arch.roundRect(-52, -60, 18, 130, 3).roundRect(34, -60, 18, 130, 3).stroke({ color, width: 1.5, alpha: unlocked ? 0.5 : 0.3 })
    c.addChild(arch)

    // doorway recess
    const door = new Graphics()
    door.roundRect(-34, -40, 68, 110, 4).fill({ color: 0x05040a })
    door.circle(0, -40, 34).fill({ color: 0x05040a })
    c.addChild(door)

    // lock mechanism / light spill
    const mech = new Graphics()
    if (mastered) {
      mech.roundRect(-30, -36, 60, 104, 4).fill({ color: 0x3a2a12, alpha: 0.55 })
      for (let r = 4; r >= 1; r--) mech.circle(0, 6, r * 12).fill({ color: 0xf5c563, alpha: 0.06 })
      mech.circle(-30, 6, 16).circle(30, 6, 16).stroke({ color, width: 2, alpha: 0.8 })
    } else if (unlocked) {
      mech.circle(0, 6, 22).circle(0, 6, 15).circle(0, 6, 8).stroke({ color, width: 1.6, alpha: 0.6 })
      mech.circle(0, 6, 3).fill({ color, alpha: 0.5 })
    } else {
      mech.roundRect(-9, 4, 18, 16, 2).fill({ color: 0x2a2018 })
      mech.arc(0, 4, 7, Math.PI, 0).stroke({ color: 0x4a3a2a, width: 2 })
    }
    c.addChild(mech)

    // keystone glyph
    const glyph = new Graphics()
    drawGlyph(glyph, glyphIndexForKey(node.key), 15, color)
    glyph.y = -56; glyph.alpha = unlocked ? 0.9 : 0.4
    c.addChild(glyph)

    // ── Pair'Veth tomb name (Cinzel, dim amber, fades in on proximity) ────────
    const tombNameText = node.tombName ? new Text({
      text: node.tombName,
      style: {
        fill: 0xc89040,
        fontSize: 11,
        fontFamily: 'Cinzel, Georgia, serif',
        fontWeight: '500',
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 130,
      },
    }) : null
    if (tombNameText) {
      tombNameText.anchor.set(0.5, 0)
      tombNameText.y = 84
      tombNameText.alpha = 0
      c.addChild(tombNameText)
    }

    // ── Inscription on solved tombs (nextTombHint, italic Cinzel, very dim) ──
    const inscriptionText = (solved && node.nextTombHint) ? new Text({
      text: node.nextTombHint,
      style: {
        fill: 0xa07030,
        fontSize: 9,
        fontFamily: 'Cinzel, Georgia, serif',
        fontStyle: 'italic',
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 110,
      },
    }) : null
    if (inscriptionText) {
      inscriptionText.anchor.set(0.5, 0)
      // position below the tombName (or below the arch if no name)
      inscriptionText.y = tombNameText ? (84 + tombNameText.height + 6) : 84
      inscriptionText.alpha = 0.28   // dim at rest; brightens on hover
      c.addChild(inscriptionText)
    }

    c.eventMode = 'static'
    c.cursor = unlocked ? 'pointer' : 'not-allowed'
    c.hitArea = { contains: (x, y) => Math.abs(x) < 58 && y > -90 && y < 80 }
    c.on('pointertap', () => walkTo(p, node, unlocked))

    // hover brightens the inscription
    if (inscriptionText) {
      c.on('pointerover',  () => { inscriptionText.alpha = 0.7 })
      c.on('pointerout',   () => { inscriptionText.alpha = 0.28 })
    }

    scene.addChild(c)
    tombs.push({
      node, c, glow, mech, nextPulse, tombNameText, inscriptionText,
      p, unlocked, mastered, solved, isNext,
      baseY: p.y, phase: Math.random() * Math.PI * 2,
    })
  }

  // ── Player ─────────────────────────────────────────────────────────────────
  const player = new Container()
  const pGlow = new Graphics().circle(0, 0, 18).fill({ color: 0xfff0cf, alpha: 0.22 })
  const pBody = new Graphics().circle(0, 0, 8).fill({ color: 0xf4ecd8 }).stroke({ color: 0xf5c563, width: 2 })
  player.addChild(pGlow, pBody)
  const sp = toScene(spawn.nx, spawn.ny)
  player.x = sp.x; player.y = sp.y
  scene.addChild(player)

  const target = { x: sp.x, y: sp.y }
  let intent = null, entered = false, prevApproachKey = null

  function walkTo(point, node, unlocked) {
    target.x = point.x; target.y = point.y
    intent = unlocked ? node : null
    sound('footstep')
    if (!unlocked) onApproach({ node, locked: true })
  }

  app.stage.eventMode = 'static'
  app.stage.hitArea = { contains: () => true }
  // Character follows the cursor; tomb entry still requires clicking the tomb.
  app.stage.on('pointermove', (e) => {
    target.x = e.global.x
    target.y = e.global.y
  })

  let flash = 0
  function respawn(sp2) {
    const q = toScene(sp2.nx, sp2.ny)
    player.x = q.x; player.y = q.y; target.x = q.x; target.y = q.y
    intent = null; entered = false; flash = 1
  }

  // ── Ticker ───────────────────────────────────────────────────────────────
  let t = 0
  app.ticker.add((ticker) => {
    const dt = ticker.deltaTime; t += dt
    const moving = dist(player, target) > 1.5
    const ease = reducedMotion ? 0.5 : 0.12
    player.x = lerp(player.x, target.x, ease)
    player.y = lerp(player.y, target.y, ease)

    if (!reducedMotion) {
      scene.y = moving ? Math.sin(t * 0.5) * 0.5 : lerp(scene.y, 0, 0.2)
      pGlow.alpha = 0.18 + Math.sin(t * 0.1) * 0.07
    }
    if (flash > 0) { flash = Math.max(0, flash - 0.03); pGlow.alpha = 0.22 + flash * 0.7 }

    let nearest = null, nd = Infinity
    for (const tb of tombs) {
      const d = dist(player, tb.p)
      if (d < nd) { nd = d; nearest = tb }

      if (!reducedMotion) {
        tb.c.y = tb.baseY + Math.sin(t * 0.03 + tb.phase) * 1.6
        const want = (tb.unlocked && d < 200) ? 0.95 : 0.85
        tb.c.scale.set(lerp(tb.c.scale.x, want, 0.1))
        tb.glow.alpha = lerp(tb.glow.alpha, tb.unlocked ? (d < 200 ? 0.5 : 0.25) : 0.12, 0.1)
        if (tb.mech && tb.unlocked && !tb.mastered) tb.mech.rotation = Math.sin(t * 0.02 + tb.phase) * 0.05
      }

      // tomb name: fade in as player approaches, fade out when far
      if (tb.tombNameText) {
        const targetAlpha = d < NAME_FADE_DIST ? Math.min(1, (NAME_FADE_DIST - d) / (NAME_FADE_DIST - ENTER_RADIUS * 1.2)) : 0
        tb.tombNameText.alpha = lerp(tb.tombNameText.alpha, targetAlpha, 0.08)
      }

      // named-next amber pulse: sine wave on alpha, visible only when not too close (ambient signal)
      if (tb.nextPulse) {
        tb.nextPulse.alpha = (0.3 + Math.sin(t * 0.06 + tb.phase) * 0.25) * (tb.unlocked ? 1 : 0.5)
      }
    }

    const inRange = nearest && nd < ENTER_RADIUS * 2.2
    const approachKey = inRange ? nearest.node.key : null
    if (approachKey !== prevApproachKey) {
      if (inRange) { onApproach({ node: nearest.node, locked: !nearest.unlocked }); if (nearest.unlocked) sound('tomb_proximity') }
      else onApproach(null)
      prevApproachKey = approachKey
    }

    if (intent && !entered) {
      const tp = tombs.find(x => x.node.key === intent.key)
      if (tp && dist(player, tp.p) < ENTER_RADIUS) { entered = true; sound('door_open'); onEnterTomb(intent) }
    }
  })

  return {
    app,
    respawn,
    destroy() { app.destroy(true, { children: true, texture: false }) },
  }
}
