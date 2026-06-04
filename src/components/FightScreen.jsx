import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'
import { runSolution, starterCode } from '../lib/runner.js'
import { useHintEngine } from '../lib/useHintEngine.js'
import { tierConfig } from '../lib/progression.js'
import { useReducedMotion } from '../lib/useReducedMotion.js'
import LootDrop from './LootDrop.jsx'
import ChamberBackground from './atmosphere/ChamberBackground.jsx'
import HintsPanel from './HintsPanel.jsx'
import SystemBadge from './SystemBadge.jsx'

export default function FightScreen() {
  const meta        = useStore(s => s.meta)
  const arc         = useStore(s => s.arc)
  const monster     = useStore(s => s.activeMonster)
  const sin         = useStore(s => s.activeSin)
  const planet      = useStore(s => s.activePlanet)
  const tier        = useStore(s => s.tier)
  const recordWin   = useStore(s => s.recordWin)
  const returnToExplore = useStore(s => s.returnToExplore)
  const die         = useStore(s => s.die)
  const abandon     = useStore(s => s.abandonFight)
  const recordSystem = useStore(s => s.recordSystem)

  const reduced = useReducedMotion()
  const accent  = planet?.accent ?? '#a78bfa'
  const problem = meta?.problem ?? {}
  const cfg     = tierConfig(tier)
  const key     = monster?.key

  // Acts 1 and 2 are quest narrative — shown progressively as the story, not as hints.
  // Act 3 is the mirror — the single real hint, driven by the hint engine.
  const act1 = arc?.sections?.act1
  const act2 = arc?.sections?.act2
  const act3 = arc?.sections?.act3
  const hintEngine = useHintEngine({ tier, mirror: act3 })

  // Act 2 surfaces after the first failed submit (brute-force visibly fails under pressure).
  const [showAct2, setShowAct2] = useState(false)

  const [code, setCode]   = useState(() => starterCode(meta))
  const [busy, setBusy]   = useState(false)
  const [mode, setMode]   = useState(null)   // 'run' | 'submit'
  const [result, setResult] = useState(null)
  const [phase, setPhase] = useState('fighting') // fighting | passing | loot | dying

  const startRef    = useRef(Date.now())
  const attemptsRef = useRef(0)
  const prevMirror  = useRef(false)
  const solvedRef   = useRef(false)

  // mirror surfacing is the system event (HINT_REQUESTED / first-use observation)
  useEffect(() => {
    if (hintEngine.mirrorRevealed && !prevMirror.current) {
      prevMirror.current = true
      recordSystem({ type: 'hint' })
    }
  }, [hintEngine.mirrorRevealed, recordSystem])

  const examples = problem.examples ?? problem.tests ?? []

  const doRun = async () => {
    setBusy(true); setMode('run')
    const r = await runSolution({ code, problem, includePerf: false })
    setResult(r); setBusy(false)
  }

  const doSubmit = async () => {
    attemptsRef.current += 1
    setBusy(true); setMode('submit')
    const r = await runSolution({ code, problem, includePerf: true })
    setResult(r); setBusy(false)

    if (r.verdict === 'pass') {
      solvedRef.current = true
      const sinsBefore = useStore.getState().progress.defeated?.[key] ?? []
      const isNewSin = !sinsBefore.includes(sin)
      const mastered = isNewSin && sinsBefore.length + 1 >= 7
      await recordWin()
      // hintsUsed: 0 = no mirror shown → SOLVE_NO_HINTS; 3 = mirror used → SOLVE_WITH_MIRROR
      await recordSystem({
        type: 'solve', conceptKey: key, tier,
        hintsUsed: hintEngine.mirrorRevealed ? 3 : 0,
        attemptIndex: attemptsRef.current,
        efficient: true, solveMs: Date.now() - startRef.current,
        benchmarkMs: problem.benchmarkMs ?? 120000, isNewSin, mastered,
      })
      setPhase('passing')
      setTimeout(() => setPhase('loot'), reduced ? 200 : 1500)
    } else if (r.verdict === 'slow') {
      // soft fail: correct but not efficient — reveal Act 2 if not yet shown, no death
      if (!showAct2) setShowAct2(true)
      hintEngine.onFail()
      recordSystem({ type: 'slow', conceptKey: key })
    } else {
      // hard fail: wrong / error / timeout — reveal Act 2 if not yet shown, then die
      if (!showAct2) setShowAct2(true)
      hintEngine.onFail()
      recordSystem({ type: 'death', conceptKey: key })
      setPhase('dying')
      setTimeout(() => die(), reduced ? 200 : 1600)
    }
  }

  // leaving mid-fight without solving = giving up
  const giveUpAndLeave = () => {
    if (!solvedRef.current) recordSystem({ type: 'giveup', conceptKey: key })
    abandon()
  }

  return (
    <div className={`relative w-full min-h-screen flex flex-col ${phase === 'dying' ? 'screen-shake' : ''}`}
      style={{ background: '#0a0806', cursor: 'crosshair' }}>
      <ChamberBackground planetId={planet?.id} />

      {/* top bar — carved lintel */}
      <div className="relative z-10 flex items-center justify-between px-6 py-3"
        style={{ borderBottom: '1px solid rgba(139,94,60,0.28)', background: 'linear-gradient(180deg, rgba(10,8,6,0.7), transparent)' }}>
        <div className="concept-name text-base" style={{ color: accent, textShadow: `0 0 18px ${accent}55` }}>
          {meta?.tomb?.title ?? monster?.label}
        </div>
        <div className="flex items-center gap-5">
          <SystemBadge align="right" />
          <button onClick={giveUpAndLeave} className="ui-label text-[10px] text-amber-200/50 hover:text-amber-200/90 transition-colors">← retreat to ruins</button>
        </div>
      </div>

      {/* split */}
      <div className="relative z-10 flex-1 grid lg:grid-cols-2">
        {/* LEFT — quest narrative (Acts 1+2) then hint panel (Act 3 mirror only) */}
        <div className="relative p-6 md:p-10 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 49px)' }}>

          {/* Tomb situation — always visible */}
          {!cfg.stripStory && (
            <>
              <div className="ui-label text-[10px] text-amber-700/70 mb-3">Act I</div>
              <p className="story-text text-amber-100/80 mb-8" style={{ textShadow: '0 1px 10px rgba(0,0,0,0.6)' }}>
                {act1 ?? meta?.tomb?.story?.[0] ?? problem.prompt}
              </p>
            </>
          )}

          {cfg.stripStory && (
            <>
              <div className="ui-label text-[10px] text-amber-700/70 mb-3">The constraint</div>
              <p className="story-text text-amber-100/80 mb-8" style={{ textShadow: '0 1px 10px rgba(0,0,0,0.6)' }}>
                {problem.prompt}
              </p>
            </>
          )}

          {/* Act 2 — surfaces after first failed submit */}
          <AnimatePresence>
            {!cfg.stripStory && showAct2 && act2 && (
              <motion.div key="act2"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
                className="mb-8">
                <div className="ui-label text-[10px] text-amber-700/70 mb-3">Act II</div>
                <p className="story-text text-amber-100/70" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.5)' }}>
                  {act2?.replace(/\n(?!\n)/g, ' ').trim()}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Act 3 — the mirror, the single real hint */}
          <HintsPanel hintEngine={hintEngine} accent={accent} expert={!cfg.showMirror} />
        </div>

        {/* RIGHT — editor + results (shadowed, the torch doesn't reach) */}
        <div className="relative p-6 md:p-8 overflow-y-auto"
          style={{ maxHeight: 'calc(100vh - 49px)', background: 'rgba(5,4,3,0.66)',
                   borderLeft: '1px solid rgba(139,94,60,0.22)', boxShadow: 'inset 24px 0 60px -30px rgba(0,0,0,0.9)' }}>
          <div className="ui-label text-[10px] text-amber-700/70 mb-2">The challenge</div>
          <p className="text-amber-100/70 text-sm leading-relaxed mb-4">{problem.prompt}</p>

          {/* examples */}
          <div className="space-y-1 mb-5 font-mono text-xs">
            {examples.map((e, i) => (
              <div key={i} className="text-slate-500">
                {JSON.stringify(e.input)} <span className="text-slate-700">→</span> <span className="text-slate-400">{JSON.stringify(e.output)}</span>
              </div>
            ))}
          </div>

          {/* editor — carved stone frame */}
          <div className="overflow-hidden mb-4" style={{
            borderRadius: 10, border: '1px solid rgba(139,94,60,0.45)',
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.5), 0 8px 30px -12px rgba(0,0,0,0.9)',
            background: '#0b0a08',
          }}>
            <div className="flex items-center justify-between px-3 py-1.5"
              style={{ borderBottom: '1px solid rgba(139,94,60,0.3)', background: 'linear-gradient(180deg,#15110c,#0b0a08)' }}>
              <span className="ui-label text-[10px] text-amber-700/70">solution.js</span>
              <span className="text-[10px] text-amber-700/60 font-mono">fn <span className="text-amber-300/70">{problem.functionName}</span></span>
            </div>
            <textarea
              value={code} onChange={e => setCode(e.target.value)} spellCheck={false} rows={12}
              className="code-surface w-full bg-transparent text-emerald-300/90 p-4 outline-none resize-none"
              style={{ background: '#0b0a08', tabSize: 2 }}
            />
          </div>

          {/* actions */}
          <div className="flex items-center gap-3 mb-5">
            <button onClick={doRun} disabled={busy}
              className="ui-label px-5 py-2.5 rounded-lg text-[11px] text-amber-200/90 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
              style={{ background: 'linear-gradient(180deg,#1c150e,#120d09)', border: '1px solid rgba(139,94,60,0.45)' }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 18px rgba(245,166,35,0.35)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
              {busy && mode === 'run' ? 'Running…' : 'Run examples'}
            </button>
            <button onClick={doSubmit} disabled={busy}
              onMouseDown={() => console.log('SOUND: lock_attempt')}
              className="ui-label px-6 py-2.5 rounded-lg text-[11px] text-amber-50 transition-transform active:scale-[0.96] disabled:opacity-50"
              style={{ background: `linear-gradient(180deg, ${accent}cc, ${accent}88)`, border: `1px solid ${accent}`, boxShadow: `0 0 22px ${accent}44` }}>
              {busy && mode === 'submit' ? 'Validating…' : 'Submit to the lock ⚔'}
            </button>
            <span className="text-[10px] text-amber-800/60">Run is safe · Submit has stakes</span>
          </div>

          {result && <Results result={result} mode={mode} problem={problem} />}
        </div>
      </div>

      {/* overlays */}
      <AnimatePresence>
        {phase === 'passing' && <DoorOpen key="door" accent={accent} />}
        {phase === 'dying'   && <Death key="death" />}
      </AnimatePresence>

      {phase === 'loot' && (
        <LootDrop arc={arc} meta={meta} monster={monster} sin={sin} tier={tier} accent={accent} onCollect={returnToExplore} />
      )}
    </div>
  )
}

// ── Results ───────────────────────────────────────────────────────────────────

function Results({ result, mode, problem }) {
  const { verdict, correctness, perf, compileError, budget } = result
  const tests = problem.tests ?? []

  return (
    <div className="rounded-xl p-4" style={{ background: 'rgba(10,8,6,0.7)', border: '1px solid rgba(139,94,60,0.35)' }}>
      {compileError && <div className="text-red-400 text-xs font-mono mb-2">{compileError}</div>}

      {correctness?.results?.length > 0 && (
        <div className="space-y-1 mb-3">
          {correctness.results.map((r, i) => (
            <div key={i} className="flex items-center gap-2 font-mono text-xs">
              <span>{r.ok ? <span className="text-emerald-400">✓</span> : <span className="text-red-400">✕</span>}</span>
              <span className="text-amber-200/40">{JSON.stringify(tests[i]?.input)}</span>
              <span className="text-amber-900/60">→</span>
              <span className="text-amber-200/60">{JSON.stringify(r.expected)}</span>
              {!r.ok && r.got !== undefined && <span className="text-red-400/70">got {JSON.stringify(r.got)}</span>}
              {r.error && <span className="text-red-400/70">{r.error}</span>}
            </div>
          ))}
        </div>
      )}

      {/* verdict line */}
      <div className="text-sm font-medium">
        {verdict === 'pass'  && <span className="text-emerald-400">Correct ✓ &nbsp; Efficient ✓ — the lock yields.</span>}
        {verdict === 'wrong' && <span className="text-red-400">Wrong answer ✕ — the lock rejects you.</span>}
        {verdict === 'error' && <span className="text-red-400">{result.correctness?.timedOut ? 'Timed out — possible infinite loop ✕' : 'Your code threw ✕'}</span>}
        {verdict === 'slow'  && (
          <span className="text-amber-400">
            Correct ✓ &nbsp; Too slow ✗ — it works but won't scale{perf?.timeMs ? ` (${Math.round(perf.timeMs)}ms vs ${budget}ms)` : ''}. There's a faster pattern.
          </span>
        )}
        {mode === 'run' && verdict === 'pass' && <span className="text-emerald-400/70 ml-2 text-xs">(examples only — Submit for the real lock)</span>}
      </div>
    </div>
  )
}

// ── Overlays ──────────────────────────────────────────────────────────────────

function DoorOpen({ accent }) {
  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none overflow-hidden"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ background: 'rgba(10,8,6,0.78)' }}>
      {/* warm golden flash */}
      <motion.div className="absolute inset-0" style={{ background: '#f5c563' }}
        initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0] }} transition={{ duration: 0.9, times: [0, 0.3, 1] }} />
      {/* door splitting open, light spilling out */}
      <motion.div initial={{ scaleY: 0.04, opacity: 0.5 }} animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{ width: 190, height: 280, borderRadius: '50% 50% 8px 8px',
                 background: 'radial-gradient(ellipse at 50% 40%, #fff6cf, #f5c563 40%, transparent 75%)',
                 boxShadow: '0 0 120px 40px rgba(245,197,99,0.6)' }} />
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        className="absolute text-center">
        <div className="ui-label text-[11px]" style={{ color: '#3a2a12', textShadow: '0 0 10px rgba(245,197,99,0.8)' }}>The tomb opens</div>
      </motion.div>
    </motion.div>
  )
}

function Death() {
  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="absolute inset-0" style={{ background: '#7f1d1d' }}
        initial={{ opacity: 0 }} animate={{ opacity: [0, 0.5, 0.25] }} transition={{ duration: 0.6 }} />
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative text-center">
        <div className="text-5xl mb-3">💀</div>
        <div className="text-red-300 tracking-[0.3em] uppercase text-sm">The lock rejects you</div>
        <div className="text-slate-500 text-xs mt-2">Respawning at the last checkpoint…</div>
      </motion.div>
    </motion.div>
  )
}
