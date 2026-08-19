# 🌲 Deep Work Forest

Timer deep work yang bisa dipakai di laptop maupun HP, tersinkron lewat Supabase.
Setiap sesi fokus yang selesai jadi satu pohon di hutanmu.

## Fitur

- **Aturan 52/17** — 52 menit fokus, otomatis lanjut 17 menit istirahat.
- **Stopwatch bebas** — buat sesi tanpa target waktu tetap.
- **Hutanku** — histori pohon (sesi selesai) per hari / minggu / bulan, plus streak harian.
- **Sinkron multi-device** — login pakai magic link (tanpa password), data sesi tersimpan di Supabase jadi laptop dan HP nyambung.
- Pohon tumbuh (animasi) mengikuti progress sesi, dan layu kalau sesi dibatalkan.

## 1. Setup Supabase (gratis)

1. Buat akun & project baru di [supabase.com](https://supabase.com) (paket Free cukup untuk pemakaian pribadi).
2. Di dashboard project, buka **SQL Editor** → jalankan isi file `supabase/schema.sql` yang ada di folder ini. Ini akan membuat tabel `sessions` beserta Row Level Security-nya (jadi cuma kamu yang bisa baca/tulis data kamu sendiri).
3. Buka **Authentication → Providers**, pastikan **Email** aktif. Untuk magic link, opsi default Supabase sudah cukup (tidak perlu setup SMTP sendiri untuk pemakaian ringan; kalau nanti mau volume tinggi, baru perlu SMTP custom).
4. Buka **Authentication → URL Configuration**, tambahkan URL GitHub Pages kamu nanti (contoh: `https://username.github.io/deepwork-forest/`) ke **Redirect URLs**, supaya link magic link mengarah balik ke app-mu, bukan localhost.
5. Buka **Project Settings → API**, catat:
   - `Project URL`
   - `anon public` key

## 2. Setup lokal

```bash
npm install
cp .env.example .env
```

Isi `.env` dengan `Project URL` dan `anon key` dari langkah di atas:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxx
```

Jalankan dev server:

```bash
npm run dev
```

## 3. Deploy ke GitHub Pages

1. Buat repo baru di GitHub, misal `deepwork-forest`.
2. Buka `vite.config.ts`, pastikan baris `base:` sesuai **nama repo** kamu persis, contoh:
   ```ts
   base: '/deepwork-forest/',
   ```
3. Push project ini ke repo tersebut:
   ```bash
   git init
   git add .
   git commit -m "Init deep work forest"
   git branch -M main
   git remote add origin https://github.com/USERNAME/deepwork-forest.git
   git push -u origin main
   ```
4. Di GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**, tambahkan dua secret:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   (Nilainya sama seperti di `.env` lokal kamu. Ini supaya GitHub Actions bisa build project dengan kredensial Supabase tanpa kredensial itu ikut ter-commit ke repo.)
5. Di **Settings → Pages**, pilih source **GitHub Actions**.
6. Push apa pun ke branch `main` akan otomatis build & deploy (lihat `.github/workflows/deploy.yml`). Setelah selesai, app-mu ada di:
   ```
   https://USERNAME.github.io/deepwork-forest/
   ```
7. Jangan lupa balik ke langkah 1.4 di Supabase, pastikan URL final ini sudah masuk ke **Redirect URLs**.

## Struktur project

```
src/
  lib/
    supabaseClient.ts   # koneksi ke Supabase
    types.ts             # tipe data + konstanta 52/17
  hooks/
    useAuth.ts            # login/logout magic link
    useTimer.ts           # logika timer 52/17 & stopwatch
    useSessions.ts        # CRUD sesi ke Supabase + hitung statistik forest
  components/
    AuthGate.tsx          # layar login
    TimerView.tsx         # tampilan timer utama
    GrowingTree.tsx        # pohon SVG yang tumbuh sesuai progress
    MiniTree.tsx           # ikon pohon kecil di grid histori
    Forest.tsx             # tab hari/minggu/bulan + grid pohon
supabase/
  schema.sql              # skema tabel + RLS, jalankan di SQL Editor Supabase
```

## Catatan

- Kalau ingin notifikasi browser saat fase berganti, izinkan notifikasi saat diminta browser (opsional, app tetap jalan tanpa itu).
- Kalau reload/tutup tab di tengah sesi, sesi yang belum ditutup akan tetap tercatat `in_progress` di database — belum ada auto-recovery untuk kasus ini di versi awal ini, bisa jadi pengembangan lanjutan.
