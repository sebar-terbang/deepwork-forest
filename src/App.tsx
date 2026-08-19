import { AuthGate, useAuth } from './components/AuthGate'
import { TimerView } from './components/TimerView'
import { Forest } from './components/Forest'
import { useSessions } from './hooks/useSessions'

function App() {
  const { user, loading: authLoading, signInWithMagicLink, signOut } = useAuth()
  const { createSession, closeSession, refresh, stats } = useSessions(user?.id)

  if (authLoading) {
    return (
      <div className="app-loading">
        <p>Memuat…</p>
      </div>
    )
  }

  if (!user) {
    return <AuthGate onSignIn={signInWithMagicLink} />
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-brand">🌲 Deep Work Forest</p>
        <button className="app-signout" onClick={signOut}>
          Keluar
        </button>
      </header>

      <main className="app-main">
        <TimerView
          createSession={createSession}
          closeSession={closeSession}
          onSessionSettled={refresh}
        />
        <Forest stats={stats} />
      </main>
    </div>
  )
}

export default App
