import { Link } from 'react-router-dom';

export function WatchPage() {
  return (
    <main className="viewer-shell">
      <section className="viewer-panel">
        <div className="hero">
          <div>
            <span className="badge">Local offline watch page</span>
            <h1>TinyStationRunner viewer</h1>
            <p className="muted">
              This simple page is intended for local-network playback and should remain usable even when the system has no
              internet access.
            </p>
          </div>
          <div className="toolbar">
            <Link className="button secondary" to="/login">
              Admin login
            </Link>
          </div>
        </div>

        <div className="video-frame">
          <div>
            <strong>Player placeholder</strong>
            <p>Phase 0 will later bind this area to the local HLS output, for example `/local-stream/playlist.m3u8`.</p>
          </div>
        </div>

        <div className="grid two">
          <div className="card">
            <div className="card-header">
              <h2>Viewer notes</h2>
            </div>
            <div className="card-body">
              <ul className="list">
                <li className="list-item">Works as a simple local webpage for small audiences.</li>
                <li className="list-item">Can stay on the LAN without any external services.</li>
                <li className="list-item">Uses the same local output that the admin preview will monitor.</li>
              </ul>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2>Planned player behavior</h2>
            </div>
            <div className="card-body">
              <ul className="list">
                <li className="list-item">Auto-load local stream manifest when available.</li>
                <li className="list-item">Show clear offline/error state if playout is not active.</li>
                <li className="list-item">Remain lightweight enough for Raspberry Pi deployments.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
