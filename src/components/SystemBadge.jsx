import useStore from '../store.js'
import SpiderGraph from './SpiderGraph.jsx'
import { getAttributes } from '../lib/attributeEngine.js'

// Subtle HUD cluster: spider thumbnail + STATUS + current title. Opens the status screen.
export default function SystemBadge({ align = 'left' }) {
  const progress = useStore(s => s.progress)
  const openStatus = useStore(s => s.openStatus)
  const attrs = getAttributes(progress)
  const title = progress.title?.title

  return (
    <button onClick={openStatus}
      className="pointer-events-auto flex items-center gap-2 group"
      style={{ flexDirection: align === 'right' ? 'row-reverse' : 'row' }}>
      <div className="rounded-md p-0.5 transition-all group-hover:scale-110"
        style={{ border: '1px solid rgba(245,166,35,0.3)', background: 'rgba(10,8,6,0.5)' }}>
        <SpiderGraph attributes={attrs} size={36} showLabels={false} showRanks={false} animate={false} minimal />
      </div>
      <div style={{ textAlign: align === 'right' ? 'right' : 'left' }}>
        <div className="ui-label text-[9px] text-amber-200/60 group-hover:text-amber-100 transition-colors">Status</div>
        {title && <div className="concept-name text-[11px] text-amber-100/80 leading-tight">{title}</div>}
      </div>
    </button>
  )
}
