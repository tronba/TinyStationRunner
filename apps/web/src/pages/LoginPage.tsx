import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? 'Login failed.');
      }

      navigate('/admin');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  }

  function handleUsernameChange(event: ChangeEvent<HTMLInputElement>) {
    setUsername(event.target.value);
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
  }

  return (
    <main className="viewer-shell">
      <div className="viewer-panel">
        <div className="hero">
          <div>
            <span className="badge">Offline-first admin login</span>
            <h1>TinyStationRunner login</h1>
            <p className="muted">Use the local admin account to manage the station and preview the live output.</p>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Username
            <input className="input" value={username} onChange={handleUsernameChange} />
          </label>

          <label>
            Password
            <input
              className="input"
              type="password"
              value={password}
              onChange={handlePasswordChange}
            />
          </label>

          {error ? <p className="error">{error}</p> : null}

          <div className="toolbar">
            <button className="button" disabled={busy} type="submit">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <Link className="button secondary" to="/watch">
              Open local viewer page
            </Link>
          </div>
        </form>

        <p className="muted">Phase 0 demo account: admin / admin</p>
      </div>
    </main>
  );
}
