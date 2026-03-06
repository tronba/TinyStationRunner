# TinyStationRunner System Plan

## 1. Product goal

TinyStationRunner is a lightweight, self-hosted playout and live-switching system for local TV-style streaming. It is designed for small broadcasters who need:

- browser-based channel control
- local browser-based viewing page with a simple player
- day/week scheduling
- automatic timed playout
- switching between prerecorded media and live inputs
- local delivery or relay to an external streaming server
- deployment on Raspberry Pi 4/5 or a small VM

## 2. Primary usage modes

### Mode A: Local streaming
- operator uploads or links media
- operator schedules daily/weekly rundown
- system outputs a local stream for a small viewer count
- a simple local webpage provides live playback in the browser
- can run fully offline on the local network when required

### Mode B: Relay/publish mode
- same scheduling and playout flow
- output is pushed to an external RTMP/SRT/WHIP-capable server or distribution service
- allows scaling viewer delivery outside the box

### Mode C: Mixed live + prerecorded
- schedule uses file playout for regular programming
- at configured times, output switches to live input
- after live segment, output returns to scheduled content or fallback filler

## 3. Core functional requirements

### Station management
- web login and operator roles
- station settings: timezone, output mode, branding defaults, fallback policy
- dashboard showing current item, next items, live state, errors
- logged-in admin preview player for monitoring the live output

### Authentication and access
- login required for admin/operator system
- local user accounts for fully offline deployments
- role-based access for scheduling, engineering, and viewer/admin functions
- session handling suitable for local self-hosted environments
- optional future extension for external identity providers, but not required for MVP

### Scheduling
- day and week views
- drag-and-drop playlist/program placement
- exact start time scheduling
- fixed-time and follow-mode events
- repeated weekly templates
- manual override and skip/hold controls
- conflict detection and schedule validation

### Media ingest and library
- import from:
  - USB media
  - local filesystem
  - SMB shares
  - remote URLs
- metadata extraction:
  - duration
  - codecs
  - resolution
  - audio/subtitle tracks
  - loudness if feasible
- media status:
  - ready
  - probing
  - missing
  - unreachable
  - incompatible
- subtitle track selection where present
- optional proxy thumbnail/waveform generation

### Playout engine
- timed start of scheduled events
- deterministic playback sequencing
- fallback item when scheduled source fails
- playlist gaps handled by filler/loop/black/slate
- support for mixed sources:
  - file-based playout
  - live input switching
- operator commands:
  - take live
  - return to playlist
  - skip current
  - restart current
  - hold next

### Live inputs
- initial target: simplest practical live ingest path
- candidate inputs:
  - local camera/capture card via FFmpeg/GStreamer on host
  - network live source via RTMP/SRT/UDP/HLS pull where practical
- input health monitoring
- preflight verification before switching on air

### Output and delivery
- internal local stream endpoint for low viewer counts
- simple local viewer webpage with embedded player for offline/local-network use
- external relay/publish mode to RTMP or SRT target
- optional HLS output for browser/device playback
- health metrics for outgoing stream

### Observability and ops
- structured logs
- event/audit history
- job status for imports/probing/transcoding
- alerts in UI for missing media or failed live source
- backup/export of settings and schedules

### Warning and failure detection
- built-in warning system that detects when critical subsystems go down or become degraded
- monitor at minimum:
  - web/API availability
  - scheduler loop health
  - playout controller heartbeat
  - FFmpeg/stream pipeline process status
  - live input health
  - storage/share reachability
  - outbound relay/output health
- warnings shown prominently in the web UI dashboard
- warning severity levels: info, warning, critical
- configurable notifications through practical off-the-shelf channels such as email, webhook, and optionally Telegram/Discord/Slack later
- latching alarms for critical failures until acknowledged or cleared
- audit log of warning creation, escalation, acknowledgement, and recovery

## 4. Non-functional requirements

- lightweight enough for Raspberry Pi 4/5
- works on Linux VM deployments
- resilient to media path outages
- restart-safe schedule state recovery
- minimal moving parts for self-hosting
- low operational complexity
- secure local-first deployment

## 5. Recommended architecture

Use a modular monolith first, with clean internal boundaries.

Prefer off-the-shelf software for media transport, process supervision, alert delivery, storage access, and authentication where practical. Custom code should focus on the station-specific parts: scheduling, playout orchestration, media/source abstraction, and operator workflow.

### 5.1 Main components

1. **Web UI**
   - operator dashboard
   - scheduler views
   - media library
   - live controls
  - logged-in live preview player

2. **Viewer portal**
  - lightweight local webpage with embedded player
  - designed to work entirely on local network/offline deployments
  - optional public/local access mode independent from admin pages

3. **Application API**
   - authentication
   - scheduling APIs
   - media source management
   - playout control APIs
   - websocket updates for now/next/status

4. **Scheduler service**
   - expands schedule templates into concrete events
   - computes now/next/fallback state
   - validates conflicts and gaps

5. **Media manager**
   - ingest jobs
   - source connectors for disk/USB/SMB/URL
   - media probing and track discovery
   - subtitle selection metadata

6. **Playout controller**
   - converts schedule into playout actions
   - orchestrates playback engine and live switching
   - maintains state machine for on-air output

7. **Streaming engine adapter**
   - wraps FFmpeg first
   - optional GStreamer support later if needed on Pi
   - manages output pipelines and switching commands

8. **Persistence layer**
   - SQLite for MVP
   - PostgreSQL optional later
   - stores schedules, assets, source configs, logs, settings

9. **Health and warning service**
  - collects heartbeats and probe results from all critical modules
  - evaluates warning rules and severity
  - drives dashboard alarms and external notifications
  - stores warning state, acknowledgements, and recovery history

### 5.2 Why modular monolith first

- simplest deployment on Pi/VM
- easier debugging for a media-heavy control application
- lower memory usage than microservices
- can still split components later if growth requires it

## 6. Suggested technology stack

Design principle:
- maximize practical use of proven off-the-shelf components before building custom infrastructure
- build custom logic only where TinyStationRunner needs station-specific behavior

### Backend
- **Language:** TypeScript
- **Runtime:** Node.js LTS
- **Framework:** Fastify or NestJS
- **ORM:** Prisma
- **Database:** SQLite for MVP, PostgreSQL later
- **Realtime:** WebSocket or Socket.IO
- **Jobs:** in-process queue first, then Redis-backed queue only if needed

### Frontend
- **Framework:** React
- **Build:** Vite
- **UI:** Tailwind CSS + component library
- **Scheduler UI:** drag-and-drop timeline/week grid using React DnD or dnd-kit
- **Player delivery:** browser playback through local HLS page for simple offline viewing

### Media/streaming layer
- **Primary engine:** FFmpeg
- **Optional later:** GStreamer for advanced switching/input handling on Linux/Pi
- **Media probing:** ffprobe
- **Thumbnails/previews:** FFmpeg-generated assets

### Off-the-shelf software to prefer
- **Process supervision:** systemd on Pi/VM, rather than a custom supervisor
- **Media engine:** FFmpeg/ffprobe first, rather than building playback primitives
- **Optional advanced media graphing:** GStreamer only where FFmpeg alone becomes limiting
- **SMB access:** OS-mounted SMB/CIFS shares first, rather than implementing SMB protocol logic in-app
- **Local delivery:** standard HLS or RTMP components, not a custom streaming protocol
- **Notifications:** SMTP email and generic webhooks first; add chat integrations later through existing webhook-compatible services
- **Auth for MVP:** local auth in-app; external SSO only if clearly needed later
- **Metrics/monitoring later:** Prometheus-compatible metrics and Grafana dashboards if deployments need deeper observability

### Platform
- Linux-first deployment
- Docker optional for VM installs
- systemd service mode strongly recommended for Pi installs

## 7. High-level domain model

### Core entities
- `User`
- `Session`
- `Role`
- `StationSettings`
- `MediaAsset`
- `MediaLocation`
- `SubtitleTrack`
- `LiveSource`
- `ScheduleTemplate`
- `ScheduleEvent`
- `Playlist`
- `PlayoutState`
- `OutputTarget`
- `SystemWarning`
- `Heartbeat`
- `Job`
- `AuditEvent`

### Important relationships
- a `MediaAsset` can have multiple `MediaLocation` records
- a `ScheduleEvent` references either a `MediaAsset`, `Playlist`, or `LiveSource`
- `PlayoutState` tracks current and next active event
- `OutputTarget` determines local-only versus relay mode

## 8. Playout engine design

Use a single active output pipeline controlled by a playout state machine.

### State machine
- `idle`
- `preparing`
- `playing_file`
- `switching_to_live`
- `live`
- `switching_to_file`
- `error`
- `fallback`

### Rules
- scheduler determines the intended event timeline
- playout controller prepares next source before transition time
- if a file fails, switch to fallback slate/filler
- if live source is unavailable, stay on fallback or continue file content based on policy
- on restart, recover current event from persisted state and current clock

## 9. Media source handling plan

### USB/local disk
- watch configured folders
- manual rescan button
- stable mount-path abstraction so schedules reference logical media IDs, not raw paths

### SMB
- store share config securely
- background connectivity test
- cached probe metadata
- retry and unavailable-state marking

### URL sources
- support direct media URLs first
- optional authenticated URLs later
- validate reachability before scheduling when possible

## 10. Subtitle support

MVP scope:
- detect embedded subtitle tracks
- detect common sidecar subtitle files where feasible
- allow operator to choose default subtitle track per asset/event
- pass subtitle selection into the playback pipeline when supported

Later scope:
- burn-in versus selectable subtitle modes
- language preference rules

## 11. Output modes

### Local mode
- produce local HLS and/or RTMP endpoint for a small audience
- optimized for low complexity
- include a very simple local viewer webpage with player controls for watch-only use
- support fully offline LAN operation with no external dependencies

### Relay mode
- push outbound stream to configured external server
- start/stop health reporting
- support primary target first, backup target later

## 12. Security baseline

- local user authentication
- hashed passwords
- CSRF/session protection or token auth as appropriate
- encrypted storage for SMB credentials and output secrets
- role-based permissions for scheduling vs engineering controls
- admin pages available only after login
- stream preview available inside authenticated admin UI

## 13. Warning system design

The warning system should be first-class, not an afterthought.

### Objectives
- detect failures quickly
- distinguish degraded service from total outage
- surface actionable operator guidance
- use simple, standard delivery methods

### Initial monitored checks
- API heartbeat check
- scheduler heartbeat freshness check
- playout engine process check
- active output stream health check
- live source availability check
- media source reachability check for SMB/URL/local mounts
- disk space and temp workspace threshold checks

### Warning lifecycle
- `open`
- `acknowledged`
- `resolved`
- `suppressed`

### Initial notification policy
- always show active warnings in dashboard
- critical warnings can send email and/or webhook notifications
- repeated failures should use rate limiting to avoid spam
- recovery notifications should be supported for critical alarms

### MVP implementation approach
- keep warning evaluation inside the modular monolith
- use periodic health probes and component heartbeats
- persist warning state in the database
- expose active warnings through dashboard and API
- integrate with systemd restart behavior rather than building a custom watchdog process

## 14. MVP scope recommendation

Build the smallest useful station first.

### MVP features
- single-station setup
- local auth
- login-protected admin/operator UI
- media library from local disk and URLs
- ffprobe metadata ingest
- daily/weekly scheduler
- drag-and-drop web scheduling
- timed file playout
- one live source type
- local output mode
- simple local viewer webpage with embedded player
- offline-capable local viewing on LAN
- logged-in live preview inside admin dashboard
- single relay target
- subtitle track selection metadata
- built-in warning dashboard with critical subsystem monitoring
- email and webhook warning notifications
- basic dashboard and logs

### Explicitly defer from MVP
- multi-station tenancy
- distributed workers
- automatic transcoding farm
- advanced graphics/lower thirds
- SCTE insertion
- ad sales/traffic integration
- redundant failover cluster

## 15. Delivery phases

### Phase 0: Architecture and repo bootstrap
- choose stack and repo layout
- define domain schema
- set up app shell, API shell, DB migrations, lint/test
- define health checks, heartbeats, and warning model
- define auth model and local viewer page architecture

### Phase 1: Media library foundation
- asset model
- import jobs
- local disk + URL ingestion
- ffprobe parsing
- media browser UI

### Phase 2: Scheduling foundation
- day/week views
- drag-and-drop scheduling
- conflict checks
- now/next calculations

### Phase 3: Timed playout MVP
- FFmpeg playout controller
- single output mode
- automatic event start
- fallback handling

### Phase 4: Live switching
- add one live source type
- manual and scheduled transitions
- health checks and return-to-playlist flow

### Phase 5: External relay and hardening
- outbound relay target
- better logs/monitoring
- restart recovery
- Pi tuning and packaging
- email/webhook warning notifications
- validate offline/local-network viewing mode

## 16. Proposed repository structure

```text
TinyStationRunner/
  apps/
    server/        # API, scheduler, playout control
    web/           # React UI
  packages/
    shared/        # shared types, validation schemas
    media-core/    # ffprobe parsers, media models, pipeline helpers
  docs/
    system-plan.md
    architecture.md
    roadmap.md
```

## 17. Initial implementation decisions

Recommended defaults for first build:

- TypeScript across frontend and backend
- Fastify backend instead of heavier framework
- React + Vite frontend
- Prisma + SQLite initially
- FFmpeg/ffprobe as required system dependency
- systemd service supervision on Linux deployments
- SMTP/webhook-based notifications before any bespoke integrations
- OS-mounted SMB shares before custom source adapters where possible
- local session-based login for admin UI
- HLS-based local viewer page for browser playback
- Linux target first, with Raspberry Pi validation after VM MVP works

## 18. Key risks and mitigations

### Risk: FFmpeg switching complexity
Mitigation:
- start with simple process orchestration and clearly defined source types
- avoid overpromising seamless frame-accurate switching in MVP

### Risk: unreliable network/SMB media
Mitigation:
- cache metadata
- preflight availability checks
- fallback policy at playout time

### Risk: Pi performance limits
Mitigation:
- prioritize stream copy where possible
- avoid unnecessary transcoding
- define supported codecs/resolutions for MVP

### Risk: schedule drift or restart edge cases
Mitigation:
- persist playout state
- clock-based recomputation on startup
- strong integration tests around transitions

### Risk: hidden failures in unattended operation
Mitigation:
- centralize subsystem health checks
- use latched critical warnings and external notifications
- rely on systemd restarts plus operator-visible recovery history

## 19. Recommended next implementation step

Start with **Phase 0** and create:
- monorepo structure
- backend and frontend app shells
- shared package for domain schemas
- initial Prisma schema
- basic dashboard, health endpoint, and warning model
- login flow and placeholder local viewer page

That gives a base for iterative implementation without locking the project into a heavy architecture too early.
