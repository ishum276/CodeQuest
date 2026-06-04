import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'
import SpiderGraph from './SpiderGraph.jsx'
import { ATTRS, ATTR_META, RANKS, rankIndex, getAttributes, computeContext } from '../lib/attributeEngine.js'
import { assessmentFor } from '../lib/systemAssessment.js'

function RankBar({ rank }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className="h-1.5 w-3 rounded-sm"
          style={{ background: i <= rank ? '#f5a623' : 'rgba(58,44,30,0.7)', opacity: i <= rank ? (0.5 + (i / 9) * 0.5) : 1 }} />
      ))}
    </div>
  )
}

export default function StatusScreen() {
  const open        = useStore(s => s.statusOpen)
  const close       = useStore(s => s.closeStatus)
  const openJourney = useStore(s => s.openJourney)
  const progress    = useStore(s => s.progress)

  const attrs = getAttributes(progress)
  const ctx = computeContext(progress)
  const assessment = assessmentFor(ctx.ranks)
  const title = progress.title ?? { title: 'Unnamed Wanderer', earned: 'The ruins have not yet named you.' }
  const sessions = progress.sessions ?? 1

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex justify-end"
          initial={{ background: 'rgba(0,0,0,0)' }} animate={{ background: 'rgba(0,0,0,0.55)' }} exit={{ background: 'rgba(0,0,0,0)' }}
          onClick={close}>
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            onClick={e => e.stopPropagation()}
            className="h-full w-full max-w-[520px] overflow-y-auto"
            style={{ background: 'linear-gradient(160deg, #100c08, #070504)', borderLeft: '1px solid rgba(245,166,35,0.3)', cursor: 'auto' }}
          >
            <div className="p-7">
              {/* header */}
              <div className="flex items-center justify-between mb-1">
                <span className="ui-label text-[10px]" style={{ color: '#f5a623' }}>PAIR'VETH SYSTEM — WANDERER STATUS</span>
                <button onClick={close} className="ui-label text-[10px] text-amber-200/50 hover:text-amber-200/90">✕</button>
              </div>
              <p className="story-text text-amber-200/40 text-xs mb-7">
                4,000 years of silence. You have been here {sessions} session{sessions !== 1 ? 's' : ''}.
              </p>

              {/* title */}
              <div className="text-center mb-6">
                <div className="concept-name text-2xl text-amber-100" style={{ textShadow: '0 0 24px rgba(245,166,35,0.35)' }}>{title.title}</div>
                <div className="story-text italic text-amber-200/50 text-sm mt-1">{title.earned}</div>
              </div>

              {/* spider graph */}
              <div className="flex justify-center mb-6">
                <SpiderGraph attributes={attrs} size={300} animate />
              </div>

              {/* attribute list */}
              <div className="space-y-3 mb-7">
                {ATTRS.map(a => {
                  const r = rankIndex(attrs[a] || 0)
                  return (
                    <div key={a} className="rounded-lg p-3" style={{ background: 'rgba(20,15,10,0.6)', border: '1px solid rgba(58,44,30,0.5)' }}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="ui-label text-[11px]" style={{ color: ATTR_META[a].color }}>{ATTR_META[a].label}</span>
                        <span className="concept-name text-xs text-amber-100">{RANKS[r]}</span>
                      </div>
                      <RankBar rank={r} />
                      <p className="story-text text-amber-200/40 text-xs mt-2">{ATTR_META[a].desc}</p>
                    </div>
                  )
                })}
              </div>

              {/* assessment */}
              <div className="rounded-lg p-4 mb-6" style={{ background: 'rgba(245,166,35,0.04)', border: '1px solid rgba(245,166,35,0.2)' }}>
                <div className="ui-label text-[10px] mb-2" style={{ color: '#f5a623' }}>System Assessment</div>
                <p className="story-text text-amber-100/80" style={{ fontSize: 15 }}>{assessment}</p>
              </div>

              <button onClick={openJourney}
                className="ui-label w-full py-3 rounded-lg text-[11px] text-amber-200/80 hover:text-amber-100 transition-colors"
                style={{ border: '1px solid rgba(245,166,35,0.3)' }}>
                Read the full record →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
