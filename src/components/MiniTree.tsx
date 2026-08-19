import type { FocusSession } from '../lib/types'

interface MiniTreeProps {
  session: FocusSession
}

/** Ikon pohon kecil untuk grid "Hutanku". Ukuran merepresentasikan durasi sesi. */
export function MiniTree({ session }: MiniTreeProps) {
  const minutes = Math.round(session.actual_duration_sec / 60)
  const scale = Math.min(0.7 + minutes / 90, 1.3)

  return (
    <div className="mini-tree" title={`${minutes} menit fokus \u00b7 ${session.mode}`}>
      <svg viewBox="0 0 40 40" style={{ transform: `scale(${scale})` }}>
        <circle cx="20" cy="15" r="12" className="mini-tree-leaves" />
        <rect x="18" y="24" width="4" height="12" className="mini-tree-trunk" />
      </svg>
    </div>
  )
}
