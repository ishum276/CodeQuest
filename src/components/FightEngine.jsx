import useStore from '../store.js'

// ── Shared wrappers ───────────────────────────────────────────────────────────

function Screen({ children }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 md:p-12"
      style={{ background: '#050a1a' }}>
      {children}
    </div>
  )
}

function Card({ children, glow }) {
  return (
    <div
      className="w-full max-w-2xl rounded-2xl p-8"
      style={{
        background: 'linear-gradient(135deg,#0d1225 0%,#111827 100%)',
        border:     `1px solid ${glow ? 'rgba(139,92,246,0.35)' : 'rgba(51,65,85,0.5)'}`,
        boxShadow:  glow ? '0 0 40px rgba(139,92,246,0.15)' : 'none',
      }}
    >
      {children}
    </div>
  )
}

// ── Progress bar (5 steps) ────────────────────────────────────────────────────

const PHASES = ['act1','act2','act3','fight','loot']

function ProgressBar({ current }) {
  const idx = PHASES.indexOf(current)
  return (
    <div className="w-full max-w-2xl flex items-center gap-1.5 mb-8">
      {PHASES.map((p, i) => (
        <div key={p} className={`h-0.5 flex-1 rounded-full transition-all duration-500 ${i <= idx ? 'bg-violet-500' : 'bg-slate-800'}`} />
      ))}
    </div>
  )
}

// ── Breadcrumb ────────────────────────────────────────────────────────────────

function Crumb({ monster, sin }) {
  return (
    <p className="text-xs text-slate-600 tracking-widest uppercase mb-5">
      {monster?.label} &mdash; {sin ? sin.charAt(0).toUpperCase() + sin.slice(1) : ''} Arc
    </p>
  )
}

// ── Act panel ─────────────────────────────────────────────────────────────────

function ActPanel({ actNum, arc, onContinue }) {
  const { sections, frontmatter } = arc
  const contentKey = `act${actNum}`
  const text = sections?.[contentKey] ?? ''

  const labels = { 1: 'Act I', 2: 'Act II', 3: 'Act III — The Mirror' }
  const isLast = actNum === 3

  return (
    <Card>
      <div className="mb-6">
        <p className="text-xs text-violet-400/50 uppercase tracking-widest font-mono mb-1">
          {labels[actNum]}
        </p>
        <p className="text-slate-500 text-xs">{frontmatter?.tone}</p>
      </div>

      <p className="story-text text-slate-200 text-base mb-10 whitespace-pre-line">
        {text}
      </p>

      <button
        onClick={onContinue}
        className="px-7 py-3 rounded-xl font-medium text-sm transition-all duration-150 active:scale-95 hover:scale-[1.02]"
        style={{
          background:  'linear-gradient(135deg,#4f46e5,#7c3aed)',
          boxShadow:   '0 0 20px rgba(124,58,237,0.35)',
        }}
      >
        {isLast ? 'Face the monster →' : 'Continue →'}
      </button>
    </Card>
  )
}

// ── Fight phase (stub) ────────────────────────────────────────────────────────

function FightPhase({ meta, onWin }) {
  const { problem } = meta ?? {}

  return (
    <Card>
      <p className="text-xs text-red-400/60 uppercase tracking-widest font-mono mb-6">
        The Fight
      </p>

      <p className="text-slate-200 text-base leading-relaxed mb-6 story-text">
        {problem?.prompt}
      </p>

      {problem?.tests?.length > 0 && (
        <div className="bg-slate-900/60 rounded-xl p-4 mb-6 space-y-2">
          {problem.tests.map((t, i) => (
            <p key={i} className="font-mono text-xs text-slate-400">
              <span className="text-slate-600">Example {i + 1}: </span>
              {JSON.stringify(t.input)} → <span className="text-green-400">{JSON.stringify(t.output)}</span>
            </p>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-yellow-500/15 bg-yellow-500/5 p-4 mb-8">
        <p className="text-yellow-400/60 text-xs">
          Code execution (Judge0) is coming in the next milestone.
          If you understand the O(n) hash-map solution, claim your victory.
        </p>
      </div>

      <button
        onClick={onWin}
        className="px-7 py-3 rounded-xl font-medium text-sm transition-all duration-150 active:scale-95 hover:scale-[1.02]"
        style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)', boxShadow: '0 0 20px rgba(220,38,38,0.3)' }}
      >
        I've solved it — Claim Victory ⚔
      </button>
    </Card>
  )
}

// ── Loot card ─────────────────────────────────────────────────────────────────

function LootCard({ arc, monster, sin, onCollect }) {
  const { sections, insight } = arc

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="text-center mb-6">
        <p className="text-yellow-400 text-2xl mb-1">★ Monster Defeated ★</p>
        <p className="text-slate-500 text-sm">{monster?.label} — {sin ? sin.charAt(0).toUpperCase() + sin.slice(1) : ''} Form</p>
      </div>

      {/* Main loot card */}
      <div
        className="rounded-2xl p-8"
        style={{
          background: 'linear-gradient(135deg,#0f0f2e 0%,#1a1a3e 60%,#0d1225 100%)',
          border:     '1px solid rgba(167,139,250,0.35)',
          boxShadow:  '0 0 50px rgba(139,92,246,0.2), inset 0 1px 0 rgba(255,255,255,0.03)',
        }}
      >
        <p className="text-xs text-violet-400/50 uppercase tracking-widest font-mono mb-4">Loot Card</p>
        <p className="story-text text-slate-200 text-base mb-8 whitespace-pre-line">
          {sections?.lootCard}
        </p>

        {insight && (
          <div className="border-t border-violet-500/20 pt-6">
            <p className="text-xs text-violet-400/50 uppercase tracking-widest font-mono mb-3">
              Senior Insight — Level {insight.level}: {insight.title}
            </p>
            <p className="story-text text-violet-200 text-sm leading-relaxed">
              {insight.text}
            </p>
          </div>
        )}
      </div>

      {/* Code translation */}
      {sections?.codeTranslation && (
        <div
          className="rounded-xl p-5"
          style={{ background: '#0a0f1e', border: '1px solid rgba(51,65,85,0.4)' }}
        >
          <p className="text-xs text-slate-600 font-mono mb-3 uppercase tracking-widest">Code Translation</p>
          <pre className="font-mono text-xs text-green-400 whitespace-pre overflow-x-auto leading-relaxed">
            {sections.codeTranslation}
          </pre>
        </div>
      )}

      <button
        onClick={onCollect}
        className="w-full py-4 rounded-xl font-medium text-sm transition-all duration-150 active:scale-95 hover:scale-[1.01]"
        style={{
          background: 'linear-gradient(135deg,#5b21b6,#4f46e5)',
          boxShadow:  '0 0 25px rgba(91,33,182,0.4)',
        }}
      >
        Collect Loot Card ★
      </button>
    </div>
  )
}

// ── Collected confirmation ────────────────────────────────────────────────────

function CollectedScreen({ monster, sin, progress, onReturn }) {
  const total = Object.values(progress.defeated ?? {}).reduce((n, arr) => n + arr.length, 0)

  return (
    <Card glow>
      <div className="text-center py-4">
        <div className="text-5xl mb-5">🌌</div>
        <h2 className="text-2xl font-bold text-violet-300 mb-2">Loot Collected</h2>
        <p className="text-slate-400 mb-1">
          {monster?.label} — {sin ? sin.charAt(0).toUpperCase() + sin.slice(1) : ''} arc complete
        </p>
        <p className="text-slate-600 text-sm mb-8">
          {total} card{total !== 1 ? 's' : ''} in your collection · {progress.xp ?? 0} XP
        </p>
        <button
          onClick={onReturn}
          className="px-8 py-3 rounded-xl font-medium text-sm transition-all duration-150 active:scale-95 hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg,#1e40af,#4338ca)', boxShadow: '0 0 20px rgba(67,56,202,0.3)' }}
        >
          ← Return to Galaxy
        </button>
      </div>
    </Card>
  )
}

// ── Fight engine root ─────────────────────────────────────────────────────────

export default function FightEngine() {
  const fightPhase     = useStore(s => s.fightPhase)
  const arc            = useStore(s => s.arc)
  const meta           = useStore(s => s.meta)
  const activeSin      = useStore(s => s.activeSin)
  const activeMonster  = useStore(s => s.activeMonster)
  const progress       = useStore(s => s.progress)
  const nextPhase      = useStore(s => s.nextPhase)
  const winFight       = useStore(s => s.winFight)
  const collectLoot    = useStore(s => s.collectLoot)
  const returnToGalaxy = useStore(s => s.returnToGalaxy)

  const sin = activeSin ? activeSin.charAt(0).toUpperCase() + activeSin.slice(1) : ''

  if (fightPhase === 'loading') {
    return (
      <Screen>
        <p className="text-violet-400 animate-pulse tracking-widest text-sm">ENTERING THE FIGHT...</p>
      </Screen>
    )
  }

  if (!arc && fightPhase !== 'loading') {
    return (
      <Screen>
        <p className="text-red-400 text-sm">Failed to load story arc.</p>
        <button onClick={returnToGalaxy} className="mt-4 text-violet-400 text-sm underline">
          Return to galaxy
        </button>
      </Screen>
    )
  }

  return (
    <Screen>
      <ProgressBar current={fightPhase} />
      <Crumb monster={activeMonster} sin={activeSin} />

      {fightPhase === 'act1'      && <ActPanel actNum={1} arc={arc} onContinue={nextPhase} />}
      {fightPhase === 'act2'      && <ActPanel actNum={2} arc={arc} onContinue={nextPhase} />}
      {fightPhase === 'act3'      && <ActPanel actNum={3} arc={arc} onContinue={nextPhase} />}
      {fightPhase === 'fight'     && <FightPhase meta={meta} onWin={winFight} />}
      {fightPhase === 'loot'      && <LootCard arc={arc} monster={activeMonster} sin={sin} onCollect={collectLoot} />}
      {fightPhase === 'collected' && <CollectedScreen monster={activeMonster} sin={sin} progress={progress} onReturn={returnToGalaxy} />}
    </Screen>
  )
}
