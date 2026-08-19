-- ============================================================
-- Skema database untuk Deep Work Forest
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- ============================================================

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('52-17', 'stopwatch')),
  phase text not null default 'focus' check (phase in ('focus', 'break')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  planned_duration_sec integer,        -- null untuk stopwatch (durasi bebas)
  actual_duration_sec integer not null default 0,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  created_at timestamptz not null default now()
);

-- Index buat query histori per user per tanggal (dipakai fitur "Hutanku")
create index if not exists sessions_user_started_idx
  on public.sessions (user_id, started_at desc);

-- Aktifkan Row Level Security
alter table public.sessions enable row level security;

-- User cuma boleh baca sesi miliknya sendiri
create policy "Users can view own sessions"
  on public.sessions for select
  using (auth.uid() = user_id);

-- User cuma boleh bikin sesi atas namanya sendiri
create policy "Users can insert own sessions"
  on public.sessions for insert
  with check (auth.uid() = user_id);

-- User cuma boleh update sesi miliknya sendiri (misal: nutup sesi jadi completed/abandoned)
create policy "Users can update own sessions"
  on public.sessions for update
  using (auth.uid() = user_id);

-- User cuma boleh hapus sesi miliknya sendiri
create policy "Users can delete own sessions"
  on public.sessions for delete
  using (auth.uid() = user_id);
