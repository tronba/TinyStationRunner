# TinyStationRunner Roadmap

## Goal
Deliver a practical MVP for self-hosted TV-style playout and live switching on Linux VM and Raspberry Pi.

## Milestone 1: Project bootstrap
**Target outcome**
- working monorepo
- backend and web app start locally
- database schema and migrations in place

**Acceptance criteria**
- health endpoint returns OK
- web app shell loads dashboard placeholder
- shared types package compiles
- lint/test/build scripts exist
- warning model and subsystem heartbeat design are defined
- login flow and local viewer page skeleton both exist

## Milestone 2: Media library MVP
**Target outcome**
- ingest local files and URLs
- media assets show metadata in UI

**Acceptance criteria**
- operator can add media source folders
- operator can add direct media URL
- ffprobe extracts duration, codecs, streams, subtitle tracks
- unavailable media is clearly marked
- source failures can raise warnings in the dashboard

## Milestone 3: Scheduler MVP
**Target outcome**
- operator can plan a day/week schedule in browser

**Acceptance criteria**
- drag-and-drop schedule editing works
- fixed start times are supported
- conflicts and gaps are visible
- now/next preview is computed correctly
- admin UI requires login before schedule editing is available

## Milestone 4: Timed playout MVP
**Target outcome**
- scheduled file content starts automatically on time

**Acceptance criteria**
- playout engine starts due item at the correct time
- current/next state updates in UI
- missing media triggers fallback behavior
- playout state survives service restart reasonably
- playout failure raises a critical warning
- local viewer webpage can watch the live output in browser
- logged-in admin dashboard can preview the live output

## Milestone 5: Live switching MVP
**Target outcome**
- switch between file playout and one live source type

**Acceptance criteria**
- operator can manually take live
- scheduled live events switch automatically
- operator can return to playlist
- unhealthy live input blocks unsafe transition
- unhealthy live input raises a warning with recovery state

## Milestone 6: Delivery modes
**Target outcome**
- local output and external relay both function

**Acceptance criteria**
- local viewing endpoint is available
- local viewing page works without internet access
- outbound relay target can be configured
- relay health/errors are shown in dashboard
- relay failure can notify through email or webhook

## Milestone 7: Hardening and packaging
**Target outcome**
- stable deployment on VM and Raspberry Pi

**Acceptance criteria**
- systemd or container deployment docs exist
- logs and audit events are visible
- backup/export path exists for core config
- basic resource tuning guidance exists for Pi
- critical subsystem warnings are latched, acknowledgeable, and auditable

## Suggested implementation order
1. bootstrap repo and shared types
2. media library and probing
3. scheduler and calendar UI
4. warning system and heartbeat checks
5. playout state machine
6. FFmpeg pipeline orchestration
7. live source support
8. relay/output modes
9. deployment polish
