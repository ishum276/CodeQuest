import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'
import { OBSERVATIONS } from '../lib/systemObservations.js'
import { ATTR_META } from '../lib/attributeEngine.js'

function sessionsAgo(entrySession, current) {
  const d = current - (entrySession ?? current)
  if (d <= 0) return 'today'
  if (d === 1) return '1 session ago'
  return `${d} sessions ago`
}

function Entry({ e, current, opacity }) {
  if (e.type === 'title') {
    return (
      <div className="py-3" style={{ opacity }}>
        <div className="ui-label text-[10px] text-center" style={{ color: '#f5a623' }}>
          [ TITLE {e.from ? 'CHANGED' : 'EARNED'}: {e.from ? `${e.from} → ` : ''}{e.to} ]
        </div>
      </div>
    )
  }
  if (e.type === 'rankup') {
    const m = ATTR_META[e.attribute]
    return (
      <div className="py-2" style={{ opacity }}>
        <div className="ui-label text-[10px] text-center" style={{ color: m?.color }}>
          [ {m?.label?.toUpperCase()}: {e.from} → {e.to} ]
        </div>
      </div>
    )
  }
  // observation
  const text = OBSERVATIONS[e.key] ?? ''
  const [header, ...rest] = text.split('\n')
  return (
    <div className="py-3" style={{ opacity }}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="ui-label text-[9px]" style={{ color: '#f5a623' }}>{header.replace(/[\[\]]/g, '').trim()}</span>
        <span className="text-[9px] text-amber-200/30">{sessionsAgo(e.session, current)}</span>
      </div>
      <p className="story-text whitespace-pre-line" style={{ color: '#d8c5a6', fontSize: 14, lineHeight: 1.6 }}>{rest.join('\n').trim()}</p>
    </div>
  )
}

export default function JourneyLog() {
  const open    = useStore(s => s.journeyOpen)
  const close   = useStore(s => s.closeJourney)
  const progress = useStore(s => s.progress)
  const log = [...(progress.systemLog ?? [])].reverse()   // most recent first
  const current = progress.sessions ?? 1

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ background: 'rgba(0,0,0,0.7)' }} onClick={close}>
          <motion.div
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-xl max-h-[82vh] overflow-y-auto rounded-lg"
            style={{ background: 'linear-gradient(160deg, #100c08, #070504)', border: '1px solid rgba(245,166,35,0.3)', cursor: 'auto' }}>
            <div className="sticky top-0 flex items-center justify-between px-6 py-3"
              style={{ background: 'rgba(8,6,4,0.96)', borderBottom: '1px solid rgba(245,166,35,0.25)' }}>
              <span className="ui-label text-[10px]" style={{ color: '#f5a623' }}>The Record · 4,000 years of watching</span>
              <button onClick={close} className="ui-label text-[10px] text-amber-200/50 hover:text-amber-200/90">✕</button>
            </div>
            <div className="px-6 py-4 divide-y" style={{ borderColor: 'rgba(58,44,30,0.4)' }}>
              {log.length === 0 && (
                <p className="story-text text-amber-200/40 text-sm py-6 text-center italic">
                  The record is empty. The ruins have not yet seen you act.
                </p>
              )}
              {log.map((e, i) => (
                <div key={i} style={{ borderColor: 'rgba(58,44,30,0.4)' }}>
                  <Entry e={e} current={current} opacity={Math.max(0.5, 1 - i * 0.06)} />
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
