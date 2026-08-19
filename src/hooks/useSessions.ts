import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { FocusSession, Phase, SessionStatus, TimerMode } from '../lib/types'

export function useSessions(userId: string | undefined) {
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!userId) {
      setSessions([])
      setLoading(false)
      return
    }
    setLoading(true)
    // Ambil 90 hari terakhir - cukup buat tampilan bulan ini + buffer
    const since = new Date()
    since.setDate(since.getDate() - 90)

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .gte('started_at', since.toISOString())
      .order('started_at', { ascending: false })

    if (error) {
      console.error('Gagal ambil sesi:', error.message)
    } else {
      setSessions(data as FocusSession[])
    }
    setLoading(false)
  }, [userId])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createSession = useCallback(
    async (mode: TimerMode, phase: Phase, plannedDurationSec: number | null) => {
      if (!userId) return null
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          user_id: userId,
          mode,
          phase,
          planned_duration_sec: plannedDurationSec,
          status: 'in_progress',
        })
        .select()
        .single()

      if (error) {
        console.error('Gagal bikin sesi:', error.message)
        return null
      }
      return data as FocusSession
    },
    [userId]
  )

  const closeSession = useCallback(
    async (id: string, status: SessionStatus, actualDurationSec: number) => {
      const { data, error } = await supabase
        .from('sessions')
        .update({
          status,
          actual_duration_sec: actualDurationSec,
          ended_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Gagal nutup sesi:', error.message)
        return null
      }
      setSessions((prev) => [data as FocusSession, ...prev.filter((s) => s.id !== id)])
      return data as FocusSession
    },
    []
  )

  // ---- Statistik "Hutanku" ----
  const stats = useMemo(() => {
    const completed = sessions.filter((s) => s.phase === 'focus' && s.status === 'completed')

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(startOfDay)
    // Senin sebagai awal minggu
    const dayOfWeek = (startOfDay.getDay() + 6) % 7
    startOfWeek.setDate(startOfDay.getDate() - dayOfWeek)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const inRange = (s: FocusSession, from: Date) => new Date(s.started_at) >= from

    const today = completed.filter((s) => inRange(s, startOfDay))
    const week = completed.filter((s) => inRange(s, startOfWeek))
    const month = completed.filter((s) => inRange(s, startOfMonth))

    const sumMinutes = (arr: FocusSession[]) =>
      Math.round(arr.reduce((acc, s) => acc + s.actual_duration_sec, 0) / 60)

    // Streak: jumlah hari berturut-turut (mundur dari hari ini) yang punya >= 1 sesi selesai
    const daySet = new Set(
      completed.map((s) => {
        const d = new Date(s.started_at)
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      })
    )
    let streak = 0
    const cursor = new Date(startOfDay)
    while (daySet.has(`${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`)) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    }

    return {
      today: { count: today.length, minutes: sumMinutes(today), trees: today },
      week: { count: week.length, minutes: sumMinutes(week), trees: week },
      month: { count: month.length, minutes: sumMinutes(month), trees: month },
      streak,
      abandonedTotal: sessions.filter((s) => s.phase === 'focus' && s.status === 'abandoned')
        .length,
    }
  }, [sessions])

  return { sessions, loading, refresh, createSession, closeSession, stats }
}
