# TinyStationRunner

TinyStationRunner is a lightweight, self-hosted playout and live-switching system for local TV-style streaming.

## Workspace layout
- `apps/server`: Fastify API, auth, health, warning stubs, and future playout control
- `apps/web`: React/Vite admin UI and local viewer page skeleton
- `packages/shared`: shared domain types and validation schemas
- `packages/media-core`: media probing and pipeline helper placeholders
- `docs`: product plan and roadmap

## Planned first milestone
- login-protected admin shell
- local viewer page for offline watch mode
- health endpoint and warning model
- initial Prisma schema

## Current scaffold status
- repository structure and starter code have been created
- Linux VM bootstrap has been verified on Ubuntu
- workspace dependencies install successfully on the VM
- Prisma migration + seed flow succeeds on the VM
- SQLite-backed login now works with a seeded admin account
- station settings, warnings, and heartbeat placeholders now load through Prisma

## Linux VM testing
- quick start: [docs/deployment/linux-vm-quickstart.md](docs/deployment/linux-vm-quickstart.md)
- testing strategy: [docs/deployment/vm-testing-strategy.md](docs/deployment/vm-testing-strategy.md)
- smoke checklist: [scripts/vm-smoke-checklist.md](scripts/vm-smoke-checklist.md)
- bootstrap script: [scripts/bootstrap-ubuntu-vm.sh](scripts/bootstrap-ubuntu-vm.sh)

## Next steps
1. Run `bash scripts/bootstrap-ubuntu-vm.sh` on a fresh Ubuntu VM if Node.js and system packages are missing
2. Copy `apps/server/.env.example` to `apps/server/.env` when custom local settings are needed
3. Run `npm run db:migrate:server` to create the SQLite database, apply migrations, and seed the first admin user
4. Start the API with `npm run dev:server` and the web app with `npm run dev:web`
5. Sign in with the seeded admin account `admin` / `admin`
