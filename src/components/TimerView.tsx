import { useEffect, useRef, useState } from 'react'
import { useTimer } from '../hooks/useTimer'
import { GrowingTree } from './GrowingTree'
import type { FocusSession, TimerMode } from '../lib/types'
import { BREAK_DURATION_SEC, FOCUS_DURATION_SEC } from '../lib/types'

interface TimerViewProps {
  createSession: (
    mode: TimerMode,
    phase: 'focus' | 'break',
    plannedDurationSec: number | null
  ) => Promise<FocusSession | null>
  closeSession: (
    id: string,
    status: 'completed' | 'abandoned',
    actualDurationSec: number
  ) => Promise<FocusSession | null>
  onSessionSettled: () => void
}

function formatTime(totalSec: number) {
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const pad = (n: number) => n.toString().padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

export function TimerView({ createSession, closeSession, onSessionSettled }: TimerViewProps) {
  const currentSessionId = useRef<string | null>(null)
  const [wilted, setWilted] = useState(false)

  const {
    mode,
    setMode,
    phase,
    status,
    elapsedSec,
    remainingSec,
    progress,
    start,
    pause,
    stop,
  } = useTimer({
    onPhaseComplete: async (finishedPhase, actualSec) => {
      if (currentSessionId.current) {
        await closeSession(currentSessionId.current, 'completed', actualSec)
        currentSessionId.current = null
        onSessionSettled()
      }
      // Untuk mode 52/17, otomatis buka sesi baru buat fase berikutnya
      if (mode === '52-17') {
        const nextPhase = finishedPhase === 'focus' ? 'break' : 'focus'
        const nextDuration = nextPhase === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC
        const created = await createSession(mode, nextPhase, nextDuration)
        currentSessionId.current = created?.id ?? null
        setWilted(false)
      }
    },
  })

  async function handleStart() {
    setWilted(false)
    if (!currentSessionId.current) {
      const plannedDuration =
        mode === 'stopwatch' ? null : phase === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC
      const created = await createSession(mode, phase, plannedDuration)
      currentSessionId.current = created?.id ?? null
    }
    start()
  }

  function handlePause() {
    pause()
  }

  async function handleStopManually(kind: 'completed' | 'abandoned') {
    const finalSec = stop(kind)
    if (currentSessionId.current) {
      await closeSession(currentSessionId.current, kind, finalSec)
      currentSessionId.current = null
      onSessionSettled()
    }
    if (kind === 'abandoned') {
      setWilted(true)
      window.setTimeout(() => setWilted(false), 1600)
    }
  }

  function handleModeChange(next: TimerMode) {
    if (status === 'running') return
    setMode(next)
  }

  // Notifikasi & suara halus di pergantian fase (opsional, gagal senyap kalau diblokir browser)
  useEffect(() => {
    if (status === 'idle' && elapsedSec === 0 && phase === 'break') {
      try {
        new Notification('Waktunya istirahat 🌿', {
          body: 'Fase fokus selesai. Istirahat 17 menit dulu.',
        })
      } catch {
        /* notifikasi tidak tersedia / belum diizinkan, abaikan */
      }
    }
  }, [status, elapsedSec, phase])

  const treeProgress = mode === 'stopwatch' ? Math.min(elapsedSec / (52 * 60), 1) : progress ?? 0

  return (
    <section className="timer-view">
      <div className="timer-mode-switch" role="tablist" aria-label="Mode timer">
        <button
          role="tab"
          aria-selected={mode === '52-17'}
          className={`mode-btn${mode === '52-17' ? ' mode-btn--active' : ''}`}
          onClick={() => handleModeChange('52-17')}
          disabled={status === 'running'}
        >
          Aturan 52/17
        </button>
        <button
          role="tab"
          aria-selected={mode === 'stopwatch'}
          className={`mode-btn${mode === 'stopwatch' ? ' mode-btn--active' : ''}`}
          onClick={() => handleModeChange('stopwatch')}
          disabled={status === 'running'}
        >
          Stopwatch
        </button>
      </div>

      <p className="timer-phase-label">
        {mode === '52-17' ? (phase === 'focus' ? 'Fase fokus' : 'Fase istirahat') : 'Sesi bebas'}
      </p>

      <div className="timer-stage">
        <GrowingTree progress={treeProgress} wilted={wilted} />
        <div className="timer-clock">
          {mode === 'stopwatch' ? formatTime(elapsedSec) : formatTime(remainingSec ?? 0)}
        </div>
      </div>

      <div className="timer-controls">
        {status !== 'running' ? (
          <button className="btn btn-primary" onClick={handleStart}>
            {elapsedSec > 0 ? 'Lanjut' : 'Mulai'}
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={handlePause}>
            Jeda
          </button>
        )}

        {mode === 'stopwatch' && elapsedSec > 0 && (
          <button className="btn btn-primary" onClick={() => handleStopManually('completed')}>
            Selesai, tanam pohon
          </button>
        )}

        {elapsedSec > 0 && (
          <button className="btn btn-ghost" onClick={() => handleStopManually('abandoned')}>
            Batalkan sesi
          </button>
        )}
      </div>
    </section>
  )
}
