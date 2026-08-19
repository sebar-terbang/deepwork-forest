export type TimerMode = '52-17' | 'stopwatch'
export type Phase = 'focus' | 'break'
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned'

export interface FocusSession {
  id: string
  user_id: string
  mode: TimerMode
  phase: Phase
  started_at: string
  ended_at: string | null
  planned_duration_sec: number | null
  actual_duration_sec: number
  status: SessionStatus
  created_at: string
}

// Konstanta aturan 52/17
export const FOCUS_DURATION_SEC = 52 * 60
export const BREAK_DURATION_SEC = 17 * 60
