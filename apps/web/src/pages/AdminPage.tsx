import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusCard } from '../components/StatusCard';

interface StationStatus {
  stationName: string;
  timezone: string;
  currentItem: string;
  nextItem: string;
  output: {
    mode: 'offline' | 'local' | 'relay';
    viewerUrl: string;
    previewUrl: string;
    isLive: boolean;
  };
  activeWarnings: Array<{
    id: string;
    code: string;
    severity: 'info' | 'warning' | 'critical';
    state: string;
    message: string;
    source: string;
  }>;
  heartbeats: Array<{
    component: string;
    status: 'healthy' | 'degraded' | 'down';
    checkedAt: string;
    detail?: string;
  }>;
}

interface AuthState {
  user: {
    id: string;
    username: string;
    role: string;
  };
}

export function AdminPage() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [status, setStatus] = useState<StationStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const authResponse = await fetch('/api/auth/me', {
          credentials: 'include',
        });

        if (authResponse.status === 401) {
          navigate('/login');
          return;
        }

        const authPayload = (await authResponse.json()) as AuthState;
        const statusResponse = await fetch('/api/station/status', {
          credentials: 'include',
        });
        const statusPayload = (await statusResponse.json()) as StationStatus;

        if (!active) {
          return;
        }

        setAuth(authPayload);
        setStatus(statusPayload);
      } catch (loadError) {
        if (!active) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : 'Failed to load dashboard.');
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleLogout() {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    navigate('/login');
  }

  if (error) {
    return (
      <main className="page">
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!auth || !status) {
    return (
      <main className="page">
        <p className="muted">Loading admin dashboard…</p>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="hero">
        <div>
          <span className="badge">Logged in as {auth.user.username}</span>
          <h1>{status.stationName} admin</h1>
          <p className="muted">Offline-capable control shell with local stream preview and warning overview.</p>
        </div>
        <div className="toolbar">
          <Link className="button secondary" to={status.output.viewerUrl}>
            Open viewer page
          </Link>
          <button className="button" onClick={handleLogout} type="button">
            Sign out
          </button>
        </div>
      </header>

      <section className="grid two">
        <StatusCard title="On-air status">
          <div className="grid">
            <div className="kpi">
              <span className="muted">Current</span>
              <strong>{status.currentItem}</strong>
            </div>
            <div className="kpi">
              <span className="muted">Next</span>
              <strong>{status.nextItem}</strong>
            </div>
            <div className="kpi">
              <span className="muted">Timezone</span>
              <strong>{status.timezone}</strong>
            </div>
          </div>
        </StatusCard>

        <StatusCard title="Logged-in live preview">
          <div className="player-shell">
            <div className="preview-box">
              <div>
                <strong>Preview placeholder</strong>
                <p>This panel will play the same local stream used by the viewer page after playout wiring is added.</p>
                <p className="muted">Expected preview URL: {status.output.previewUrl}</p>
              </div>
            </div>
            <div className="toolbar">
              <span className="badge">Mode: {status.output.mode}</span>
              <span className={`badge ${status.output.isLive ? '' : 'warning'}`}>
                {status.output.isLive ? 'Live' : 'Preview idle'}
              </span>
            </div>
          </div>
        </StatusCard>
      </section>

      <section className="grid two" style={{ marginTop: '16px' }}>
        <StatusCard title="Active warnings">
          <ul className="list">
            {status.activeWarnings.map((warning) => (
              <li className="list-item" key={warning.id}>
                <div className={`badge ${warning.severity === 'critical' ? 'critical' : warning.severity === 'warning' ? 'warning' : ''}`}>
                  {warning.severity.toUpperCase()}
                </div>
                <h3>{warning.code}</h3>
                <p>{warning.message}</p>
                <p className="muted">
                  Source: {warning.source} · State: {warning.state}
                </p>
              </li>
            ))}
          </ul>
        </StatusCard>

        <StatusCard title="Subsystem heartbeats">
          <ul className="list">
            {status.heartbeats.map((heartbeat) => (
              <li className="list-item" key={heartbeat.component}>
                <div className={`badge ${heartbeat.status === 'down' ? 'critical' : heartbeat.status === 'degraded' ? 'warning' : ''}`}>
                  {heartbeat.status}
                </div>
                <h3>{heartbeat.component}</h3>
                <p>{heartbeat.detail ?? 'No detail supplied.'}</p>
                <p className="muted">Checked at {new Date(heartbeat.checkedAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </StatusCard>
      </section>
    </main>
  );
}
