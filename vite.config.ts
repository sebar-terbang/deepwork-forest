import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Ganti 'deepwork-forest' di bawah dengan NAMA REPO GitHub kamu persis.
// Contoh: kalau repo-nya https://github.com/username/fokus-hutan
// maka base harus '/fokus-hutan/'
export default defineConfig({
  plugins: [react()],
  base: '/deepwork-forest/',
})
