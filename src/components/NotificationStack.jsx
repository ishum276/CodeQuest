import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store.js'

function SystemNotification({ note, onDismiss }) {
  const timer = useRef(null)
  const [header, ...rest] = (note.text ?? '').split('\n')
  const body = rest.join('\n').trim()

  const arm = () => { timer.current = setTimeout(onDismiss, 4000) }
  const disarm = () => clearTimeout(timer.current)

  useEffect(() => { arm(); return disarm }, [])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      onMouseEnter={disarm} onMouseLeave={arm}
      onClick={onDismiss}
      className="w-[420px] max-w-[90vw] cursor-pointer rounded-md overflow-hidden"
      style={{ background: 'linear-gradient(160deg, rgba(14,11,8,0.96), rgba(8,6,4,0.96))',
               border: '1px solid rgba(245,166,35,0.4)', boxShadow: '0 0 30px rgba(245,166,35,0.12), 0 16px 40px -16px rgba(0,0,0,0.9)' }}
    >
      <div className="px-4 py-1.5" style={{ borderBottom: '1px solid rgba(245,166,35,0.25)', background: 'rgba(245,166,35,0.06)' }}>
        <span className="ui-label text-[10px]" style={{ color: '#f5a623' }}>{header.replace(/[\[\]]/g, '').trim()}</span>
      </div>
      <p className="story-text px-4 py-3 whitespace-pre-line" style={{ color: '#e7d8bf', fontSize: 14, lineHeight: 1.6 }}>
        {body}
      </p>
    </motion.div>
  )
}

export default function NotificationStack() {
  const notifications = useStore(s => s.notifications)
  const dismiss = useStore(s => s.dismissNotification)
  const visible = notifications.slice(-2)   // newest two

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-3 pointer-events-none">
      <AnimatePresence>
        {visible.map(n => (
          <div key={n.id} className="pointer-events-auto">
            <SystemNotification note={n} onDismiss={() => dismiss(n.id)} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
