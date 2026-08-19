import { useState, type FormEvent } from 'react'
import { useAuth } from '../hooks/useAuth'

export function AuthGate({ onSignIn }: { onSignIn: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await onSignIn(email)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim link masuk.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-gate">
      <div className="auth-card">
        <p className="auth-eyebrow">Deep Work Forest</p>
        <h1 className="auth-title">Tanam fokusmu.</h1>
        <p className="auth-body">
          Masuk pakai email supaya hutanmu tersimpan dan tersambung antara laptop dan HP.
        </p>

        {sent ? (
          <p className="auth-sent">
            Link masuk sudah dikirim ke <strong>{email}</strong>. Cek email kamu dan klik link-nya
            di device ini.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="email"
              required
              placeholder="emailkamu@contoh.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input"
            />
            <button type="submit" disabled={submitting} className="auth-submit">
              {submitting ? 'Mengirim…' : 'Kirim link masuk'}
            </button>
            {error && <p className="auth-error">{error}</p>}
          </form>
        )}
      </div>
    </div>
  )
}

export { useAuth }
