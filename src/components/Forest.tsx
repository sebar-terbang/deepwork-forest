import { useState } from 'react'
import type { FocusSession } from '../lib/types'
import { MiniTree } from './MiniTree'

interface ForestProps {
  stats: {
    today: { count: number; minutes: number; trees: FocusSession[] }
    week: { count: number; minutes: number; trees: FocusSession[] }
    month: { count: number; minutes: number; trees: FocusSession[] }
    streak: number
    abandonedTotal: number
  }
}

type RangeKey = 'today' | 'week' | 'month'

const RANGE_LABEL: Record<RangeKey, string> = {
  today: 'Hari ini',
  week: 'Minggu ini',
  month: 'Bulan ini',
}

export function Forest({ stats }: ForestProps) {
  const [range, setRange] = useState<RangeKey>('today')
  const current = stats[range]

  const hours = Math.floor(current.minutes / 60)
  const mins = current.minutes % 60

  return (
    <section className="forest">
      <div className="forest-header">
        <h2 className="forest-title">Hutanku</h2>
        {stats.streak > 1 && (
          <span className="forest-streak">🔥 {stats.streak} hari beruntun</span>
        )}
      </div>

      <div className="forest-tabs" role="tablist" aria-label="Rentang waktu hutan">
        {(Object.keys(RANGE_LABEL) as RangeKey[]).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={range === key}
            className={`forest-tab${range === key ? ' forest-tab--active' : ''}`}
            onClick={() => setRange(key)}
          >
            {RANGE_LABEL[key]}
          </button>
        ))}
      </div>

      <div className="forest-summary">
        <span className="forest-summary-number">{current.count}</span>
        <span className="forest-summary-label">
          pohon tertanam · {hours > 0 ? `${hours} jam ` : ''}
          {mins} menit fokus
        </span>
      </div>

      {current.trees.length === 0 ? (
        <p className="forest-empty">
          Belum ada pohon di rentang ini. Mulai sesi fokus buat mulai tanam.
        </p>
      ) : (
        <div className="forest-grid">
          {current.trees.map((s) => (
            <MiniTree key={s.id} session={s} />
          ))}
        </div>
      )}
    </section>
  )
}
