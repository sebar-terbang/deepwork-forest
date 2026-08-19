import { useCallback, useEffect, useRef, useState } from 'react'
import type { Phase, TimerMode } from '../lib/types'
import { BREAK_DURATION_SEC, FOCUS_DURATION_SEC } from '../lib/types'

export type TimerStatus = 'idle' | 'running' | 'paused'

interface UseTimerOptions {
  onPhaseComplete: (phase: Phase, actualSec: number) => void
  onTick?: (elapsedSec: number) => void
}

/**
 * Timer serbaguna:
 * - mode '52-17': hitung mundur fase fokus 52 menit lalu otomatis pindah
 *   ke fase istirahat 17 menit, lalu berhenti (idle) menunggu sesi baru.
 * - mode 'stopwatch': hitung maju tanpa batas, berhenti manual.
 */
export function useTimer({ onPhaseComplete, onTick }: UseTimerOptions) {
  const [mode, setMode] = useState<TimerMode>('52-17')
  const [phase, setPhase] = useState<Phase>('focus')
  const [status, setStatus] = useState<TimerStatus>('idle')
  const [elapsedSec, setElapsedSec] = useState(0)

  const intervalRef = useRef<number | null>(null)
  const startedAtRef = useRef<number>(0)
  const baseElapsedRef = useRef<number>(0)

  const targetSec =
    mode === 'stopwatch' ? null : phase === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC

  const clearTick = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const tick = useCallback(() => {
    const now = Date.now()
    const secs = baseElapsedRef.current + Math.floor((now - startedAtRef.current) / 1000)
    setElapsedSec(secs)
    onTick?.(secs)

    if (targetSec !== null && secs >= targetSec) {
      clearTick()
      setStatus('idle')
      onPhaseComplete(phase, targetSec)

      if (mode === '52-17' && phase === 'focus') {
        // otomatis lanjut ke fase istirahat
        setPhase('break')
        setElapsedSec(0)
        baseElapsedRef.current = 0
      } else if (mode === '52-17' && phase === 'break') {
        setPhase('focus')
        setElapsedSec(0)
        baseElapsedRef.current = 0
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetSec, phase, mode, onPhaseComplete, onTick, clearTick])

  const tickRef = useRef(tick)
  tickRef.current = tick

  const start = useCallback(() => {
    if (status === 'running') return
    startedAtRef.current = Date.now()
    setStatus('running')
    intervalRef.current = window.setInterval(() => tickRef.current(), 1000)
  }, [status])

  const pause = useCallback(() => {
    clearTick()
    baseElapsedRef.current = elapsedSec
    setStatus('paused')
  }, [clearTick, elapsedSec])

  const stop = useCallback(
    (markStatus: 'completed' | 'abandoned') => {
      clearTick()
      const finalSec = elapsedSec
      setStatus('idle')
      setElapsedSec(0)
      baseElapsedRef.current = 0
      if (markStatus === 'completed') {
        onPhaseComplete(phase, finalSec)
      }
      return finalSec
    },
    [clearTick, elapsedSec, phase, onPhaseComplete]
  )

  const reset = useCallback(() => {
    clearTick()
    setStatus('idle')
    setElapsedSec(0)
    baseElapsedRef.current = 0
    setPhase('focus')
  }, [clearTick])

  useEffect(() => clearTick, [clearTick])

  const remainingSec = targetSec !== null ? Math.max(targetSec - elapsedSec, 0) : null
  const progress = targetSec !== null ? Math.min(elapsedSec / targetSec, 1) : null

  return {
    mode,
    setMode,
    phase,
    setPhase,
    status,
    elapsedSec,
    remainingSec,
    targetSec,
    progress,
    start,
    pause,
    stop,
    reset,
  }
}
