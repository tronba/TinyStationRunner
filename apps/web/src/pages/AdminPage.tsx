import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusCard } from '../components/StatusCard';

const DASHBOARD_REFRESH_MS = 15000;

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
    state: 'open' | 'acknowledged' | 'resolved' | 'suppressed';
    message: string;
    source: string;
    createdAt: string;
    updatedAt: string;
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

interface StationSettings {
  stationName: string;
  timezone: string;
  outputMode: 'offline' | 'local' | 'relay';
  viewerUrl: string;
  previewUrl: string;
}

interface PlayoutState {
  currentItem: string;
  nextItem: string;
  isLive: boolean;
  updatedAt: string;
}

export function AdminPage() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [status, setStatus] = useState<StationStatus | null>(null);
  const [settings, setSettings] = useState<StationSettings | null>(null);
  const [playoutState, setPlayoutState] = useState<PlayoutState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [warningBusyId, setWarningBusyId] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);
  const [playoutSaving, setPlayoutSaving] = useState(false);
  const [playoutMessage, setPlayoutMessage] = useState<string | null>(null);
  const [heartbeatBusyId, setHeartbeatBusyId] = useState<string | null>(null);
  const [heartbeatMessage, setHeartbeatMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load(includeSettings: boolean) {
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
        const playoutPayload = includeSettings
          ? (await (await fetch('/api/station/playout-state', {
              credentials: 'include',
            })).json()) as PlayoutState
          : null;
        const settingsPayload = includeSettings
          ? (await (await fetch('/api/station/settings', {
              credentials: 'include',
            })).json()) as StationSettings
          : null;

        if (!active) {
          return;
        }

        setAuth(authPayload);
        if (settingsPayload) {
          setSettings(settingsPayload);
        }
        if (playoutPayload) {
          setPlayoutState(playoutPayload);
        }
        setStatus(statusPayload);
        setLastRefreshedAt(new Date().toISOString());
      } catch (loadError) {
        if (!active) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : 'Failed to load dashboard.');
      }
    }

    void load(true);

    const interval = window.setInterval(() => {
      void load(false);
    }, DASHBOARD_REFRESH_MS);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [navigate]);

  async function handleLogout() {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    navigate('/login');
  }

  function handleSettingsChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    if (!settings) {
      return;
    }

    const { name, value } = event.target;

    setSettings({
      ...settings,
      [name]: value,
    });
  }

  function handlePlayoutStateChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    if (!playoutState) {
      return;
    }

    const { name, type, checked, value } = event.target;

    setPlayoutState({
      ...playoutState,
      [name]: type === 'checkbox' ? checked : value,
    });
  }

  async function handleSettingsSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!settings) {
      return;
    }

    setSaving(true);
    setError(null);
    setSaveMessage(null);

    try {
      const response = await fetch('/api/station/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? 'Failed to save station settings.');
      }

      const updatedSettings = (await response.json()) as StationSettings;
      setSettings(updatedSettings);
      setStatus((current) => (current
        ? {
            ...current,
            stationName: updatedSettings.stationName,
            timezone: updatedSettings.timezone,
            output: {
              ...current.output,
              mode: updatedSettings.outputMode,
              viewerUrl: updatedSettings.viewerUrl,
              previewUrl: updatedSettings.previewUrl,
            },
          }
        : current));
      setSaveMessage('Station settings saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save station settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePlayoutStateSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!playoutState) {
      return;
    }

    setPlayoutSaving(true);
    setError(null);
    setPlayoutMessage(null);

    try {
      const response = await fetch('/api/station/playout-state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          currentItem: playoutState.currentItem,
          nextItem: playoutState.nextItem,
          isLive: playoutState.isLive,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? 'Failed to save playout state.');
      }

      const updated = (await response.json()) as PlayoutState;
      setPlayoutState(updated);
      setStatus((current) => (current
        ? {
            ...current,
            currentItem: updated.currentItem,
            nextItem: updated.nextItem,
            output: {
              ...current.output,
              isLive: updated.isLive,
            },
          }
        : current));
      setPlayoutMessage('Playout snapshot saved.');
      setLastRefreshedAt(new Date().toISOString());
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save playout state.');
    } finally {
      setPlayoutSaving(false);
    }
  }

  async function handleWarningAction(
    warningId: string,
    state: 'acknowledged' | 'resolved',
  ) {
    setWarningBusyId(warningId);
    setError(null);
    setWarningMessage(null);

    try {
      const response = await fetch(`/api/warnings/${warningId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ state }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? 'Failed to update warning.');
      }

      const updated = (await response.json()) as StationStatus['activeWarnings'][number];
      setStatus((current) => {
        if (!current) {
          return current;
        }

        if (state === 'resolved') {
          return {
            ...current,
            activeWarnings: current.activeWarnings.filter((warning) => warning.id !== warningId),
          };
        }

        return {
          ...current,
          activeWarnings: current.activeWarnings.map((warning) => (
            warning.id === warningId ? updated : warning
          )),
        };
      });
      setWarningMessage(state === 'resolved' ? 'Warning resolved.' : 'Warning acknowledged.');
      setLastRefreshedAt(new Date().toISOString());
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Failed to update warning.');
    } finally {
      setWarningBusyId(null);
    }
  }

  async function handleHeartbeatAction(
    component: string,
    statusValue: 'healthy' | 'degraded' | 'down',
  ) {
    setHeartbeatBusyId(component);
    setHeartbeatMessage(null);
    setError(null);

    const detailByStatus: Record<typeof statusValue, string> = {
      healthy: `${component} is responding normally.`,
      degraded: `${component} is degraded and may need operator attention.`,
      down: `${component} is unavailable and requires intervention.`,
    };

    try {
      const response = await fetch(`/api/heartbeats/${component}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          status: statusValue,
          detail: detailByStatus[statusValue],
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? 'Failed to update heartbeat.');
      }

      const updated = (await response.json()) as StationStatus['heartbeats'][number];
      setStatus((current) => (current
        ? {
            ...current,
            heartbeats: current.heartbeats.map((heartbeat) => (
              heartbeat.component === component ? updated : heartbeat
            )),
          }
        : current));
      setHeartbeatMessage(`${component} marked ${statusValue}.`);
      setLastRefreshedAt(new Date().toISOString());
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Failed to update heartbeat.');
    } finally {
      setHeartbeatBusyId(null);
    }
  }

  if (error) {
    return (
      <main className="page">
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!auth || !status || !settings || !playoutState) {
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
          <p className="muted">
            Auto-refresh every {Math.round(DASHBOARD_REFRESH_MS / 1000)} seconds.
            {lastRefreshedAt ? ` Last update: ${new Date(lastRefreshedAt).toLocaleTimeString()}.` : ''}
          </p>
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
            <div className="kpi">
              <span className="muted">Snapshot updated</span>
              <strong>{new Date(playoutState.updatedAt).toLocaleString()}</strong>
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
        <StatusCard title="Playout snapshot">
          <form className="form" onSubmit={handlePlayoutStateSave}>
            <div className="grid two form-grid">
              <label>
                Current item
                <input
                  className="input"
                  name="currentItem"
                  onChange={handlePlayoutStateChange}
                  value={playoutState.currentItem}
                />
              </label>

              <label>
                Next item
                <input
                  className="input"
                  name="nextItem"
                  onChange={handlePlayoutStateChange}
                  value={playoutState.nextItem}
                />
              </label>
            </div>

            <label className="checkbox-row">
              <input
                checked={playoutState.isLive}
                name="isLive"
                onChange={handlePlayoutStateChange}
                type="checkbox"
              />
              <span>Channel is currently live</span>
            </label>

            <div className="toolbar">
              <button className="button" disabled={playoutSaving} type="submit">
                {playoutSaving ? 'Saving…' : 'Save playout snapshot'}
              </button>
              {playoutMessage ? <p className="success-message">{playoutMessage}</p> : null}
            </div>
          </form>
        </StatusCard>

        <StatusCard title="Station settings">
          <form className="form" onSubmit={handleSettingsSave}>
            <div className="grid two form-grid">
              <label>
                Station name
                <input
                  className="input"
                  name="stationName"
                  onChange={handleSettingsChange}
                  value={settings.stationName}
                />
              </label>

              <label>
                Timezone
                <input
                  className="input"
                  name="timezone"
                  onChange={handleSettingsChange}
                  value={settings.timezone}
                />
              </label>

              <label>
                Output mode
                <select
                  className="input"
                  name="outputMode"
                  onChange={handleSettingsChange}
                  value={settings.outputMode}
                >
                  <option value="offline">offline</option>
                  <option value="local">local</option>
                  <option value="relay">relay</option>
                </select>
              </label>

              <label>
                Viewer URL
                <input
                  className="input"
                  name="viewerUrl"
                  onChange={handleSettingsChange}
                  value={settings.viewerUrl}
                />
              </label>

              <label>
                Preview URL
                <input
                  className="input"
                  name="previewUrl"
                  onChange={handleSettingsChange}
                  value={settings.previewUrl}
                />
              </label>
            </div>

            <div className="toolbar">
              <button className="button" disabled={saving} type="submit">
                {saving ? 'Saving…' : 'Save settings'}
              </button>
              {saveMessage ? <p className="success-message">{saveMessage}</p> : null}
            </div>
          </form>
        </StatusCard>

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
                <p className="muted">Updated {new Date(warning.updatedAt).toLocaleString()}</p>
                <div className="toolbar">
                  <button
                    className="button secondary"
                    disabled={warningBusyId === warning.id || warning.state !== 'open'}
                    onClick={() => void handleWarningAction(warning.id, 'acknowledged')}
                    type="button"
                  >
                    {warningBusyId === warning.id ? 'Working…' : 'Acknowledge'}
                  </button>
                  <button
                    className="button"
                    disabled={warningBusyId === warning.id}
                    onClick={() => void handleWarningAction(warning.id, 'resolved')}
                    type="button"
                  >
                    {warningBusyId === warning.id ? 'Working…' : 'Resolve'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {warningMessage ? <p className="success-message" style={{ marginTop: '12px' }}>{warningMessage}</p> : null}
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
                <div className="toolbar">
                  <button
                    className="button secondary"
                    disabled={heartbeatBusyId === heartbeat.component}
                    onClick={() => void handleHeartbeatAction(heartbeat.component, 'healthy')}
                    type="button"
                  >
                    {heartbeatBusyId === heartbeat.component ? 'Working…' : 'Mark healthy'}
                  </button>
                  <button
                    className="button secondary"
                    disabled={heartbeatBusyId === heartbeat.component}
                    onClick={() => void handleHeartbeatAction(heartbeat.component, 'degraded')}
                    type="button"
                  >
                    {heartbeatBusyId === heartbeat.component ? 'Working…' : 'Mark degraded'}
                  </button>
                  <button
                    className="button"
                    disabled={heartbeatBusyId === heartbeat.component}
                    onClick={() => void handleHeartbeatAction(heartbeat.component, 'down')}
                    type="button"
                  >
                    {heartbeatBusyId === heartbeat.component ? 'Working…' : 'Mark down'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {heartbeatMessage ? <p className="success-message" style={{ marginTop: '12px' }}>{heartbeatMessage}</p> : null}
        </StatusCard>
      </section>
    </main>
  );
}
